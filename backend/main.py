"""PharmaAI API."""

import asyncio
import os
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pydantic import BaseModel, Field

load_dotenv(Path(__file__).with_name(".env"), override=True)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
PUBMED_BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"

app = FastAPI(title="PharmaAI API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=500)
    max_results: int = Field(default=5, ge=1, le=20)


class SummarizeRequest(BaseModel):
    pmid: str = Field(min_length=1, max_length=32)
    title: str = Field(min_length=1, max_length=2_000)
    abstract: str = Field(min_length=1, max_length=20_000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10_000)
    context: str = Field(default="", max_length=20_000)


class TherapeuticRequest(BaseModel):
    disease: str = Field(min_length=1, max_length=5_000)
    viralFamily: str = Field(default="", max_length=5_000)
    molecular: str = Field(default="", max_length=5_000)
    symptoms: str = Field(default="", max_length=5_000)
    behavior: str = Field(default="", max_length=5_000)


class PathogenRequest(BaseModel):
    transmission: str = Field(default="", max_length=5_000)
    genome: str = Field(default="", max_length=5_000)
    protein: str = Field(default="", max_length=5_000)
    replication: str = Field(default="", max_length=5_000)
    cellEntry: str = Field(default="", max_length=5_000)
    immuneEvasion: str = Field(default="", max_length=5_000)


def get_client() -> Groq:
    if not GROQ_API_KEY:
        raise HTTPException(status_code=503, detail="AI service is not configured. Set GROQ_API_KEY in backend/.env.")
    return Groq(api_key=GROQ_API_KEY)


async def complete(messages: list[dict[str, str]], max_tokens: int) -> str:
    def request() -> str:
        response = get_client().chat.completions.create(
            model=GROQ_MODEL, max_tokens=max_tokens, messages=messages
        )
        return response.choices[0].message.content or ""

    try:
        return await asyncio.to_thread(request)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail="The AI service could not complete the request.") from exc


def parse_pubmed_xml(xml_text: str) -> list[dict[str, object]]:
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError as exc:
        raise HTTPException(status_code=502, detail="PubMed returned an invalid response.") from exc

    articles = []
    for element in root.findall(".//PubmedArticle"):
        pmid = element.findtext(".//PMID", "")
        title_element = element.find(".//ArticleTitle")
        title = "".join(title_element.itertext()).strip() if title_element is not None else "No title"
        abstract_parts = ["".join(part.itertext()).strip() for part in element.findall(".//AbstractText")]
        abstract = "\n\n".join(part for part in abstract_parts if part) or "No abstract available."
        authors = []
        for author in element.findall(".//Author")[:3]:
            name = " ".join(filter(None, [author.findtext("LastName"), author.findtext("ForeName")]))
            if name:
                authors.append(name)
        year = element.findtext(".//PubDate/Year") or element.findtext(".//ArticleDate/Year") or "N/A"
        articles.append({
            "pmid": pmid,
            "title": title,
            "abstract": abstract,
            "authors": authors,
            "year": year,
            "journal": element.findtext(".//Journal/Title", "Unknown Journal"),
            "url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
        })
    return articles


def split_sections(text: str, names: dict[str, str]) -> dict[str, str]:
    matches = list(re.finditer(r"^##\s+(" + "|".join(names) + r")\s*$", text, re.MULTILINE | re.IGNORECASE))
    if not matches:
        return {"full": text}
    result = {}
    for index, match in enumerate(matches):
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        result[names[match.group(1).upper()]] = text[match.end():end].strip()
    return result or {"full": text}


@app.post("/api/search")
async def search_literature(req: SearchRequest):
    try:
        async with httpx.AsyncClient(timeout=15.0) as http:
            search = await http.get(f"{PUBMED_BASE}/esearch.fcgi", params={"db": "pubmed", "term": req.query.strip(), "retmax": req.max_results, "retmode": "json", "sort": "relevance"})
            search.raise_for_status()
            pmids = search.json().get("esearchresult", {}).get("idlist", [])
            if not pmids:
                return {"articles": [], "total": 0}
            fetch = await http.get(f"{PUBMED_BASE}/efetch.fcgi", params={"db": "pubmed", "id": ",".join(pmids), "retmode": "xml"})
            fetch.raise_for_status()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="PubMed is temporarily unavailable.") from exc
    articles = parse_pubmed_xml(fetch.text)
    return {"articles": articles, "total": len(articles)}


@app.post("/api/summarize")
async def summarize_article(req: SummarizeRequest):
    prompt = f"""You are PharmaAI, an expert pharmaceutical research assistant.
Summarize this biomedical research article for a pharmaceutical researcher.
Title: {req.title}\nPMID: {req.pmid}\nAbstract: {req.abstract}
Provide concise sections for Key Finding, Research Significance, Methodology, and Limitations & Next Steps. Do not invent facts not supported by the abstract."""
    return {"pmid": req.pmid, "summary": await complete([{"role": "user", "content": prompt}], 600)}


@app.post("/api/chat")
async def research_chat(req: ChatRequest):
    system = "You are PharmaAI, an expert pharmaceutical research assistant. Help with drug discovery, therapeutics, biomedical literature, pharmacology, and research methods. Be precise, state uncertainty, and remind researchers that hypotheses require experimental validation."
    content = req.message if not req.context else f"Research context:\n{req.context}\n\nQuestion: {req.message}"
    return {"response": await complete([{"role": "system", "content": system}, {"role": "user", "content": content}], 800)}


@app.post("/api/therapeutic")
async def therapeutic_recommendation(req: TherapeuticRequest):
    prompt = f"""You are PharmaAI, an expert pharmaceutical research assistant specializing in drug discovery.
Disease characteristics: {req.disease}
Viral/Bacterial Family: {req.viralFamily or 'Not specified'}
Molecular Observations: {req.molecular or 'Not specified'}
Symptom Patterns: {req.symptoms or 'Not specified'}
Biological Behavior: {req.behavior or 'Not specified'}
Generate a research-hypothesis report with exactly these markdown H2 sections: COMPOUNDS, REPURPOSING, COMBINATION, TOXICITY, CONFIDENCE. Note uncertainty and do not present suggestions as clinical advice."""
    text = await complete([{"role": "user", "content": prompt}], 2_000)
    return split_sections(text, {"COMPOUNDS": "compounds", "REPURPOSING": "repurposing", "COMBINATION": "combination", "TOXICITY": "toxicity", "CONFIDENCE": "confidence"})


@app.post("/api/pathogen")
async def pathogen_targeting(req: PathogenRequest):
    if not (req.transmission.strip() or req.genome.strip()):
        raise HTTPException(status_code=422, detail="Provide transmission patterns or genome type.")
    prompt = f"""You are PharmaAI, an expert virologist and pharmaceutical research assistant.
Transmission Patterns: {req.transmission or 'Unknown'}
Genome Type: {req.genome or 'Unknown'}
Protein Features: {req.protein or 'Unknown'}
Replication Behavior: {req.replication or 'Unknown'}
Cell Entry Mechanisms: {req.cellEntry or 'Unknown'}
Immune Evasion Strategies: {req.immuneEvasion or 'Unknown'}
Generate an early-stage hypothesis analysis with exactly these markdown H2 sections: TARGETS, PATHWAYS, INTERVENTIONS, COMPOUNDS. Acknowledge uncertainty and state that all ideas require experimental validation."""
    text = await complete([{"role": "user", "content": prompt}], 2_000)
    return split_sections(text, {"TARGETS": "targets", "PATHWAYS": "pathways", "INTERVENTIONS": "interventions", "COMPOUNDS": "compounds"})


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "PharmaAI Backend", "ai_configured": bool(GROQ_API_KEY)}

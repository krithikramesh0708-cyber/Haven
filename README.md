<div align="center">

<img src="docs/media/banner.svg" alt="Haven: know what you're breathing" width="100%">

<br>

**Enter a room's readings. Haven flags what's unsafe, looks it up in 20 public-health and building-safety documents,<br>and tells you what to do about it. The AI runs entirely on your own computer.**

<br>

<img alt="React 19" src="https://img.shields.io/badge/React-Vite-61dafb?logo=react&logoColor=black">
<img alt="Node.js and Express" src="https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white">
<img alt="Llama 3.1" src="https://img.shields.io/badge/model-Llama%203.1%208B-0467df?logo=meta&logoColor=white">
<img alt="Ollama" src="https://img.shields.io/badge/runs%20on-Ollama-000?logo=ollama&logoColor=white">
<img alt="4,206 passages" src="https://img.shields.io/badge/index-4%2C206%20passages-7be0a3">

<br><br>

[**How it works**](#how-it-works) · [**Finding the right page**](#finding-the-right-page) · [**Tour**](#a-tour) · [**Under the hood**](#under-the-hood) · [**Run it**](#run-it)

<br>

<img src="docs/media/demo.webp" alt="Raising a basement's radon and CO2 readings, then asking the assistant what they mean" width="100%">

<sub>The wait for the model's answer (about 15 seconds) is cut from this recording.</sub>

</div>

<br>

## How it works

<table>
<tr>
<td width="33%" valign="top">

### 01 · Read the room
Eight readings per room, from **radon** and **carbon monoxide** to humidity, checked against safety limits as you type.

</td>
<td width="33%" valign="top">

### 02 · Look it up
Haven searches **4,206 passages** from the EPA, WHO, CDC, NIOSH and others for the ones that fit your readings.

</td>
<td width="33%" valign="top">

### 03 · Explain it
A local **Llama 3.1** model gets the readings, the weather and those passages, and answers in plain English.

</td>
</tr>
</table>

<br>

## Finding the right page

<img src="docs/media/retrieval.svg" alt="A map of 4,206 document passages. A question about radon and CO2 lands beside its three closest matches" width="100%">

A language model on its own can make up a safety limit. So Haven turns every passage into a **768-number vector** that captures its meaning, does the same to the question, and ranks all 4,206 by **cosine similarity**. The closest matches go into the prompt, and the model is told to base its answer on them. This is retrieval-augmented generation (RAG), written without a vector database.

<br>

## A tour

### A risk forecast for the house

<img src="docs/media/forecast.jpg" alt="Seven-day weather with mold, pollen, smoke and pipe-freeze risk" width="100%">

The week's weather, turned into what it means indoors: mold, pollen, smoke and frozen pipes.

### What the air outside has been doing

<img src="docs/media/history.jpg" alt="A chart of outdoor temperature with tabs for humidity, AQI, PM2.5, NO2 and ozone" width="100%">

Temperature, humidity, air quality index, fine particles, NO₂ and ozone for your location.

<br>

## Under the hood

```mermaid
flowchart LR
  P[("20 PDFs<br/>EPA, WHO, CDC, NIOSH")] --> C["Split into<br/>overlapping passages"]
  C --> E["nomic-embed-text<br/>768-d vectors"]
  E --> I[("Saved index<br/>.cache/")]
  R["React app<br/>readings + limits"] -->|flagged readings| Q["Embed the question"]
  Q --> S["Cosine similarity<br/>top 3 or 4"]
  I --> S
  S --> L["Llama 3.1<br/>through Ollama"]
  M["Open-Meteo<br/>weather, air quality"] --> R
  R -->|readings + weather| L
  L -->|answer| R
```

| Area | What it does |
|---|---|
| `server.js` | Reads and splits the PDFs, builds the index, runs the search, and calls the model. |
| `src/services/ollamaService.js` | Writes the prompt. Every reading over its limit is listed by name, so the model can't skip one. |
| `src/App.jsx` | Rooms, readings, safety limits and the chat. |
| `src/data/weather.js` | Weather and outdoor air quality. |
| `knowledge/` | The source documents. |

The index is built in small batches and saved as it goes. The first start takes a minute or two; after that it's **about 4 seconds**.

<br>

## Run it

Install [Ollama](https://ollama.com), then:

```bash
git clone https://github.com/krithikramesh0708-cyber/Haven.git
cd Haven
ollama pull llama3.1
ollama pull nomic-embed-text
npm install
node server.js     # backend, port 3001
npm run dev        # web app, in a second terminal
```

Readings are typed in by hand for now; no physical sensors are connected. Haven is a guide, not a replacement for a certified test or a working CO alarm.

<br>

<div align="center"><sub>Web app and document search by Krithik Ramesh. The project began as a mobile app with Rishabh Acharya, on the <code>sim</code> branch.</sub></div>

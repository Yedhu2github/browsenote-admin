
create a gemini skill to create a structured document from json and then create multiple individual seeds from that document. the json may contains multiple related or non related topics, the skill should divide it to different, each json object contains uid of the sentence where it picked from, so if need go through the documents to get more context , aware of the topic and niche the sentece belongs using uid,

this is example of the json 

[
  {
    "type": "collected",
    "sentence": "Agentic Context Engineering: A trending guide on moving beyond RAG, teaching agents to manage their own \"scratchpad\" for better long-term memory.",
    "documentUid": "b7cbb49c-0fc7-4381-9cdc-bb335a32799a",
    "id": "qbxuqdpnp"
  },
  {
    "type": "collected",
    "sentence": "PageIndex for RAG: A new strategy that replaces vector databases with a \"human-like\" navigation layer, claiming 98.7% accuracy on financial benchmarks.",
    "documentUid": "b7cbb49c-0fc7-4381-9cdc-bb335a32799a",
    "id": "ecae2i41v"
  },
  {
    "type": "freetext",
    "text": "The context management is growing , and it goes beyond RAG. Many alternatives are blooming , and the above ones are some of them.",
    "id": "wg72fswij"
  },
  {
    "type": "collected",
    "sentence": "\"Local-First\" as Default: 2026 is being hailed as the year local AI became the default for developers rather than a niche alternative, with 4B-8B models now fully usable for professional workflows.",
    "documentUid": "7f54d055-42b4-4b96-a265-a1b715e4e4df",
    "id": "qip1qacff",
    "comment": "This heading should be used as title of one of the blogs. "
  },
  {
    "type": "collected",
    "sentence": "Tooling Maturity: The llama.cpp MCP Client gives local models standardized tool-use capabilities, bridging the gap between local inference and agentic action.",
    "documentUid": "7f54d055-42b4-4b96-a265-a1b715e4e4df",
    "id": "vrrtkiaze"
  },
  {
    "type": "collected",
    "sentence": "The \"Boring\" Era: Sentiment on X and tech blogs suggests local AI has become a dependable, background service like Docker, rather than an experimental novelty.",
    "documentUid": "7f54d055-42b4-4b96-a265-a1b715e4e4df",
    "id": "j9ak6fnpa"
  },
  {
    "type": "freetext",
    "text": "The above points indicate the importance of local ai, and how it will become the future. The inference cost and privacy will make the migration of locally doable task to migrate to a striclty local ai system",
    "id": "lb8d3i9d1"
  }
]

If the order is mentioned in the freetext , the order should be considered, like assume that it is written in order, so above means the above points till the previous freetext, and the instructions to relations will be also mentioned in the freee text. this json will be mix of multiple potential seeds. see the wiki folder and read needed files to get the context of seeds , sprouts and blogs.

# The skill will be activated when user ask to generate the seeds

# Steps to follow

- fetch the json from seed_playground table in the database, if not found, return error
- read json and convert it to a document , this is a temporary document
- divide the docuemnt in to seeds based on the content and context as per the defenision of seeds
- save the seeds in the seeds folder in the blog-generation 
- sync it with database using api
- mark the current playground as processed in the database and make it uneditable (update the ui to add a clear and create new playground button to clear the current playground and create a new one)
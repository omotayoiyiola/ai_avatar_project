from dotenv import load_dotenv
load_dotenv()

from langchain_community.vectorstores import Chroma
from langchain_community.document_loaders import JSONLoader
from langchain.chains import RetrievalQA
from langchain_openai import ChatOpenAI, OpenAIEmbeddings


# 👇 Add text_content=False
 
loader = JSONLoader(
    file_path="./data/transcripts.json",
    jq_schema=".qa[]",
    text_content=False  # <--- ADD THIS
)
# 👇 Convert dicts to Document objects with answer as page_content
docs = loader.load() 


# Build vector store
vectorstore = Chroma.from_documents(
    docs,
    OpenAIEmbeddings(),  # Requires valid OPENAI_API_KEY in env
    persist_directory="./chroma_store"
)

# RetrievalQA chain
qa_chain = RetrievalQA.from_chain_type(
    llm=ChatOpenAI(temperature=0.7),
    chain_type="stuff",
    retriever = vectorstore.as_retriever(search_kwargs={"k": 4})
)
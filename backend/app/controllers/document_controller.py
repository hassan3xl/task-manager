from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..models.database import get_session
from ..models.documents import Document
from ..models.users import User
from ..schemas.document_schema import DocumentCreate, DocumentUpdate, DocumentResponse
from app.services.auth_services import get_current_user

router = APIRouter()

@router.post("/", response_model=DocumentResponse)
def create_document(
    doc: DocumentCreate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_doc = Document(**doc.dict(), owner_id=current_user.id)
    db.add(db_doc)
    db.commit()
    db.refresh(db_doc)
    return db_doc

@router.get("/", response_model=List[DocumentResponse])
def get_documents(
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    return db.query(Document).filter(Document.owner_id == current_user.id).all()

@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    document_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    doc = db.query(Document).filter(Document.id == document_id, Document.owner_id == current_user.id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc

@router.put("/{document_id}", response_model=DocumentResponse)
def update_document(
    document_id: int,
    doc_update: DocumentUpdate,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_doc = db.query(Document).filter(Document.id == document_id, Document.owner_id == current_user.id).first()
    if not db_doc:
        raise HTTPException(status_code=404, detail="Document not found")

    update_data = doc_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_doc, key, value)

    db.commit()
    db.refresh(db_doc)
    return db_doc

@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_session),
    current_user: User = Depends(get_current_user)
):
    db_doc = db.query(Document).filter(Document.id == document_id, Document.owner_id == current_user.id).first()
    if not db_doc:
        raise HTTPException(status_code=404, detail="Document not found")

    db.delete(db_doc)
    db.commit()
    return {"message": "Document deleted successfully"}

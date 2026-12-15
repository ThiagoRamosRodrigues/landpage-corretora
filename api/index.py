"""Função serverless da Vercel: todas as rotas /api/* chegam aqui (ver vercel.json)."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))

from _crm.main import app  # noqa: E402,F401

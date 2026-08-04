"""add video and document urls to posts

Revision ID: d4e8f27c9a11
Revises: c47ecbf163d4
Create Date: 2026-02-26 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision = 'd4e8f27c9a11'
down_revision = 'c47ecbf163d4'
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('posts', sa.Column('video_url', sa.String(), nullable=True))
    op.add_column('posts', sa.Column('document_url', sa.String(), nullable=True))


def downgrade():
    op.drop_column('posts', 'document_url')
    op.drop_column('posts', 'video_url')

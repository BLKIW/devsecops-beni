from alembic import context

from backend.config import database_path
from backend.storage import connect, metadata

supplied = context.config.attributes.get("connection")
if supplied is None:
    with connect(database_path()).connect() as connection:
        context.configure(connection=connection, target_metadata=metadata)
        with context.begin_transaction():
            context.run_migrations()
else:
    context.configure(connection=supplied, target_metadata=metadata)
    with context.begin_transaction():
        context.run_migrations()

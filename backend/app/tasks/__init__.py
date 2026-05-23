# Tasks package
from app.tasks.celery_tasks import celery_app, process_enquiry_task

__all__ = ["celery_app", "process_enquiry_task"]

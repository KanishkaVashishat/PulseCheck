from sqlalchemy.orm import Session
from app.email_service import send_email
from app.models import Monitor, HealthCheck, Incident


def process_monitor_check(db: Session, monitor: Monitor, result: dict):

    # 1. Save the health check
    new_check = HealthCheck(
        monitor_id=monitor.id,
        status_code=result["status_code"],
        response_time=result["response_time"],
        is_success=result["is_success"]
    )

    db.add(new_check)
    db.flush()

    # 2. Find any currently open incident
    open_incident = db.query(Incident).filter(
        Incident.monitor_id == monitor.id,
        Incident.is_resolved == False
    ).first()

    new_incident_created = False

    # 3. Resolve incident if website is working
    if result["is_success"]:

        if open_incident:
            open_incident.is_resolved = True
            open_incident.resolved_at = new_check.checked_at

    else:
        # 4. Get latest three health checks
        recent_checks = db.query(HealthCheck).filter(
            HealthCheck.monitor_id == monitor.id
        ).order_by(
            HealthCheck.id.desc()
        ).limit(3).all()

        # 5. Create incident after three consecutive failures
        if (
            len(recent_checks) == 3
            and all(not check.is_success for check in recent_checks)
            and open_incident is None
        ):
            incident = Incident(
                monitor_id=monitor.id,
                is_resolved=False
            )

            db.add(incident)
            new_incident_created = True

    # 6. Save database changes first
    db.commit()
    db.refresh(new_check)

    # 7. Send email only for a newly created incident
    if new_incident_created:
        try:
            send_email(
                subject=f"PulseCheck Alert: {monitor.name} is DOWN",
                body=f"""
An incident has been detected!

Monitor: {monitor.name}
URL: {monitor.url}

The monitor has failed its last 3 health checks.

Please investigate the issue.
"""
            )
        except Exception as e:
            print(f"Email notification failed: {e}")

    return new_check
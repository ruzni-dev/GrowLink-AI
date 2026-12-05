# MySQL backup and recovery

## Backup

Take encrypted, off-host backups using your database provider's managed backup service or a restricted MySQL client. For a logical export, run from a secure host and keep the password in a protected option file or secret manager, never directly on the command line:

```sh
mysqldump --single-transaction --routines --triggers --events --hex-blob --user="$DB_USERNAME" --host="$DB_HOST" "$MYSQL_DATABASE" > growlink-$(date -u +%Y%m%dT%H%M%SZ).sql
```

Encrypt the dump before transferring it to private backup storage. Record the application release and Flyway schema version with each backup. Retain encrypted daily backups for at least 30 days and periodic monthly backups for the organization's recovery objective; validate legal and privacy retention requirements.

For the local Compose database only, use `docker compose exec -T mysql sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines --triggers --events "$MYSQL_DATABASE"' > growlink-local.sql`. Local exports are not production backups.

## Restore drill

1. Provision an isolated MySQL instance matching the recorded version and settings.
2. Decrypt the chosen backup into a protected temporary location and verify its checksum.
3. Restore to the isolated instance using a restricted account. Do not restore over production as an experiment.
4. Verify Flyway history, table counts, foreign keys, indexes, and sampled user/profile/mentorship/opportunity records.
5. Start the matching application release against the isolated instance and test health, authentication, and representative reads.
6. Record restore duration and findings; update recovery objectives and procedures.

Production restoration is an incident response action: obtain the organization's approval, stop writes or coordinate a maintenance window, preserve a pre-restore snapshot, restore to a new database where possible, validate, and switch traffic deliberately. Never store backups under `frontend/public`, `frontend/dist`, or a web-served volume.

Uploaded verification evidence is not implemented in this repository. If added, store it in private encrypted object storage with access controls and include its metadata/content in a separate protected backup and recovery plan.

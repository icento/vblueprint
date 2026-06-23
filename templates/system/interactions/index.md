# Interactions

> Runtime call flows — how components actually talk to satisfy an operation. The *structural* shape
> (who exists, what owns what) lives in `../architecture.md`; this folder holds the *sequence* (who
> calls whom, in what order, with what failure paths) per flow (`SEQ-<name>`), one file each.

## Flows

| ID            | Flow                | Trigger          | Status   | File |
|---------------|---------------------|------------------|----------|------|
| _SEQ-example_ | _Example operation_ | _what starts it_ | proposed | [example.md](./example.md) |

_Add a flow when an operation crosses two or more components, has non-trivial ordering, or has failure
handling worth pinning down. Simple CRUD usually doesn't need one._

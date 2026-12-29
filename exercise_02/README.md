# Question 2: Create Event

**Difficulty:** Medium

Copy the `events` array and `GET /events` from `exercise_01`, then build `POST /events` in `src/index.js`.

| Field | Rules | Error message |
|---|---|---|
| `title` | String, 3 to 100 characters after trimming | `title must be 3 to 100 characters` |
| `city` | String, not empty after trimming | `city is required` |
| `capacity` | Whole number (not a string), 1 to 100000 | `capacity must be an integer from 1 to 100000` |

## Example 1

```
Body:      { "title": "  Tech Talk ", "city": "Pune", "capacity": 120 }
Status:    201
Location:  /events/5
Output:    { "id": 5, "title": "Tech Talk", "city": "Pune", "capacity": 120 }
```

## Example 2

```
Body:      { "title": "Hi", "city": "Pune", "capacity": "120" }
Status:    400
Output:    { "errors": ["title must be 3 to 100 characters",
                        "capacity must be an integer from 1 to 100000"] }
```

## Example 3

```
Body:      none
Status:    400
Output:    { "errors": [all three messages] }
```

## Constraints

- Report all errors together, in the table's order.
- Save `title` and `city` trimmed, and ignore extra fields, including an `id` sent by the client.
- An invalid request must not change `events` or use up an ID.
- A missing field or wrong type must never cause a `500`.
- A new event must appear in `GET /events`.

## Follow-up

A user double-clicks "Create" and the same request arrives twice. What happens, and whose problem is it?

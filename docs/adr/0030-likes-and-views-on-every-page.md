# ADR 0030: A like and a view count on every page

Date: 2026-12-26

## Context
The footer shows views and visitors for the whole site. The owner could not see how many people had opened one page, such as
The Next Shift, although every page was already counted (ADR 0021). Only articles had a reaction, labelled "Helpful", and the
owner asked for a Like there, on every page and on The Next Shift.

## Decision
- **One bar on every counted page**, in the root layout above the footer: this page's views and a Like button. The site totals stay
  in the footer. `/engagement` and unknown addresses have no bar.
- **On The Next Shift, both also sit in the control row** under the scene, because the end of that page is far away. The row stays one
  slim line; nothing new covers the scene (ADR 0028).
- **"Helpful" becomes "Like".** Articles keep their Redis keys and the stored name `helpful`, so votes saved earlier count as
  likes. Other pages use `engagement:page:<path>:…`. "Needs clarification" stays on articles as a second, quieter choice.
- **Reading a page no longer sets a cookie.** With a Like on every page, the old behaviour would have given `bs-reader` to every
  visitor. Only a click sets it now (180 days, HttpOnly), and the bar says so.
- **`/api/reactions` takes a page path** from the list the view counters use (`trackedPages`). The Lua update, origin check and rate limits
  are unchanged (ADR 0008, 0010).
- **Honest states**: no storage, no button; a like that cannot be saved is taken back and says so; a zero is not shown.
- **The owner dashboard has one table**: every page with its views, likes and clarification requests.

## Alternatives
- **Unique visitors per page**: would need a new counter per page that starts from zero beside views that do not, so a page could
  read "8 views, 1 visitor". One visitor already counts once per page in 30 minutes.
- **Likes without a cookie**, using the hashed address of the view counters: people behind one office address would share a like.
- **Only a bar at the end of the page**: simplest, but few visitors to The Next Shift would reach it.

## Consequences
- Each page view adds one uncached read of likes (two Redis commands, or three for a browser that has reacted).
- Likes are lifetime reactions, not verified people: another browser, or clearing cookies, allows another like.

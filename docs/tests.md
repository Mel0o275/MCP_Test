Test: Create Order
Request
- Method: POST
- URL: http://localhost:3000/orders
- Authorization: Bearer Token
- Body: raw → JSON
Request Body
{
  "items": [
    {
      "name": "Laptop",
      "quantity": 1,
      "unitPrice": 25000
    },
    {
      "name": "Mouse",
      "quantity": 2,
      "unitPrice": 500
    }
  ],
  "address": "Cairo, Egypt, Nasr City"
}


Chat Request Setup
Request
- Method: POST
- URL: http://localhost:3000/chat
- Authorization: use the same Access Token used to create the
  order.
- Body: raw → JSON
All Chat tests below use this endpoint.
. Test 1: List My Orders
Purpose: Verify that Chat reads the authenticated user's orders
through the MCP Resource orders://mine.

Body
{
  "message": "When will my order 6b22ff2fb2931e7deee9cfa7 arrive?"
}
Expected result
{
    "reply": "Your order ORD-9b9b2aca-12ff-46a0-b893-0b5d58198c53 is Pending. Estimated delivery: 2026-12-21T21:14:23.534Z."
}

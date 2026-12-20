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
- Chat returns a reply containing the user's orders.
- The order created in Test 1 should appear.
- The response should include its order number, status, and ID when
  those values are available.
MCP operation expected: readResource("orders://mine")
. Test 2: Track an Order by ID
Purpose: Verify that Chat extracts an order ID from the message and
calls the MCP Tool track-my-order.

Replace <ORDER_ID> with the actual _id returned by Create Order.

Body
{
  "message": "When will my order <ORDER_ID> arrive?"
}

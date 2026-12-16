# NestJS Orders MCP and Chat API

NestJS 12 application with MongoDB-backed authentication and orders, an official `@nestjs/mcp` Streamable HTTP server, and a rule-based `POST /chat` API that calls the MCP server through the official client SDK.

--------------------------------------------------------------------------------------------

Orders Management System with MCP Integration
1. Project Overview
This project is a NestJS application that provides an Orders Management System integrated with the Model Context Protocol (MCP).

The application allows authenticated users to:
- Create new orders.
- View their own orders.
- Find a specific order.
- Track an order and check its delivery status.
The project uses MCP to expose order-related functionality through Tools and Resources.

The Chat API is rule-based. It does not use an AI model or an LLM. Instead, it analyzes the user's message using predefined conditions and calls the appropriate MCP capability.
2. Project Architecture
The project consists of three main parts:
A. REST API
The REST API handles traditional HTTP requests.

Main endpoints:
Method	Endpoint	Description
POST	/orders	Create a new order
GET	/orders/mine	Get the authenticated user's orders
GET	/orders/:id	Get a specific order
GET	/orders/:id/track	Track an order
POST	/chat	Process a natural-language chat message
B. MCP Server
The MCP server exposes order functionality through:
- Tools: Used to execute specific operations.
- Resources: Used to read and retrieve data.
- Prompts: Used to provide reusable prompt templates.
The MCP endpoint is:
http://localhost:3000/mcp
C. Chat Service
The Chat Service receives a text message, identifies the user's intention, and decides which MCP Tool or Resource should be called.

It acts as a rule-based adapter between the user and the MCP server.
3. Authentication and Security
Authentication is an essential part of the architecture.

The application uses the existing Access Token authentication system.

There are two authentication layers:
A. HTTP Authentication
The REST API uses AuthenticationGuard.

When a user sends a protected HTTP request:
1. The user sends an Access Token in the Authorization header.
2. The guard extracts the token.
3. The token is verified using the existing token security service.
4. The authenticated user information is attached to the request.
5. The request continues to the controller.
B. MCP Authentication
The MCP server uses a custom McpJwtVerifier.

Its responsibility is to:
1. Receive the Bearer Token from the MCP request.
2. Verify the token using the existing TokenSecurity service.
3. Extract the authenticated user's ID.
4. Attach the user ID to the MCP authentication context.
The user ID is obtained from:
ctx.authInfo?.extra?.userId
The MCP Tools and Resources use this authenticated identity to access the correct user's data.

Important Security Rule:

The application never accepts a user ID from the Chat request body.

The authenticated identity comes from the verified Access Token, preventing users from accessing other users' orders by changing a request parameter.
4. Creating an Order
Order creation is handled through the REST API, not through the Chat API.
Request
POST /orders
The user sends the order information in the request body.

Example:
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
Request Flow
1. The request reaches the Orders Controller.
2. The Authentication Guard verifies the Access Token.
3. The Validation Pipe validates the request body using CreateOrderDto.
4. The controller calls the Orders Service.
5. The service creates the order and associates it with the authenticated user.
6. The created order is returned to the client.
The order is associated with the authenticated user, so each user can only access their own orders.
5. MCP Tools and Resources
The project exposes the following MCP capabilities.
A. Tools
An MCP Tool represents an operation that the client can execute.

The project provides two main Tools.

1. find-order

Purpose: Find a specific order belonging to the authenticated user.

Input:
{
  "orderId": "6b22e0da9446d5ebf2e6f370"
}
The Tool calls the Orders Service to retrieve the requested order.

Before returning the result, the service checks that the order belongs to the authenticated user.

2. track-my-order

Purpose: Retrieve the tracking information of an order.

Input:
{
  "orderId": "6b22e0da9446d5ebf2e6f370"
}
Output example:
{
  "orderNumber": "ORD-1001",
  "status": "Shipped",
  "estimatedDelivery": "2026-12-18T12:00:00.000Z"
}
The Tool returns the order status and estimated delivery date.
B. Resources
An MCP Resource represents data that the client can read.

The project provides:

orders://mine

Purpose: Retrieve all orders belonging to the authenticated user.

Unlike a Tool, this Resource is used to read data rather than execute a specific operation.
C. Resource Template
The project also provides:
orders://{orderId}
This is a Resource Template that allows reading a specific order using its ID.
D. Prompt
The project provides:
order-status-summary
Its purpose is to provide a reusable prompt template containing order information and status.

It is a registered MCP capability, but the current rule-based Chat Service does not depend on it.
6. How the Chat API Works
The Chat API receives a natural-language message and processes it using predefined rules.
Request
POST /chat
Example:
{
  "message": "Show my orders"
}
Internal Flow
1. The request reaches the Chat Controller.
2. The Authentication Guard verifies the user's Access Token.
3. The controller passes the message and Bearer Token to the Chat Service.
4. The Chat Service normalizes the message.
5. It identifies the user's intention.
6. It selects the appropriate MCP Tool or Resource.
7. The MCP Client sends the request to the MCP server.
8. The MCP server verifies the token.
9. The MCP capability retrieves the requested information.
10. The result returns to the Chat Service.
11. The Chat Service converts the result into a readable response.
The Chat Service supports three main scenarios.
7. Supported Chat Scenarios
Scenario 1: Show My Orders
Example message:
Show my orders
Processing:
1. The Chat Service detects keywords such as show, list, or view.
2. It identifies that the user wants to retrieve their orders.
3. It calls the MCP Resource:
orders://mine
4. The Resource retrieves the authenticated user's orders.
5. The Chat Service formats the result.
Expected response:
Here are your orders:
- Order ORD-1001: Shipped
- Order ORD-1002: Processing
Scenario 2: Track My Order
Example message with an order ID:
When will my order 6b22e0da9446d5ebf2e6f370 arrive?
Processing:
1. The Chat Service detects tracking-related keywords such as track, delivery, or arrive.
2. It extracts the order ID from the message.
3. It calls the MCP Tool:
track-my-order
4. The Tool retrieves the order's tracking information.
5. The Chat Service formats the result.
Example response:
Your order ORD-1001 is currently shipped.
Estimated delivery: December 18, 2026.
What happens if the user does not provide an order ID?

Example:
When will my order arrive?
The Chat Service reads:
orders://mine
Then:
- If the user has no orders, it informs them that no orders were found.
- If the user has exactly one order, it tracks that order.
- If the user has multiple orders, it asks which order they want to track.
Scenario 3: Find a Specific Order
Example message:
Find order 6b22e0da9446d5ebf2e6f370
Processing:
1. The Chat Service detects keywords such as find or search.
2. It extracts the order ID.
3. It calls the MCP Tool:
find-order
4. The Tool retrieves the requested order.
5. The Chat Service formats the returned information.
If the user does not provide an order ID, the Chat Service asks them to provide one.
8. How McpChatClient Works
The McpChatClient is responsible for communicating with the MCP server.

It provides two main methods:
A. callTool()
callTool(name, args, bearerToken)
This method:
1. Creates an MCP Client.
2. Creates a Streamable HTTP Transport.
3. Adds the user's Bearer Token to the request headers.
4. Connects to the MCP server.
5. Calls the requested Tool.
6. Reads and returns the result.
7. Closes the connection.
B. readResource()
readResource(uri, bearerToken)
This method follows the same connection process but reads an MCP Resource instead of calling a Tool.

For example:
readResource('orders://mine', bearerToken);
Why do we forward the Bearer Token?

Because the MCP server must authenticate the same user who sent the original Chat request.

This ensures that the MCP server accesses the correct user's data.
9. Overall Request Flow
The following diagram summarizes the complete architecture:
                 User
                   |
                   |
             HTTP Request
                   |
                   v
          AuthenticationGuard
                   |
             Verify JWT
                   |
                   v
             ChatController
                   |
                   v
              ChatService
                   |
          Detect User Intent
                   |
          +--------+--------+
          |        |        |
          v        v        v
        List     Track     Find
          |        |        |
          v        v        v
       Resource  Tool      Tool
          |        |        |
          +--------+--------+
                   |
                   v
              McpChatClient
                   |
            Streamable HTTP
                   |
                   v
               MCP Server
                   |
             McpJwtVerifier
                   |
             Verify JWT Again
                   |
                   v
            OrdersTools
                   |
                   v
             OrdersService
                   |
                   v
                MongoDB
                   |
                   v
             Return Result
                   |
                   v
              ChatService
                   |
                   v
             User Response
10. Important Concepts
What is MCP?
The Model Context Protocol (MCP) is a protocol that allows applications to expose their capabilities and data to MCP clients through a standardized interface.
What is the difference between a Tool and a Resource?
Tool	Resource
Executes an operation	Provides data
Can perform actions	Used to read information
Example: track-my-order	Example: orders://mine
Why do we need an MCP Client?
The MCP Client establishes communication with the MCP server and allows the application to call registered Tools and read Resources.
Why do we use Streamable HTTP Transport?
It allows the MCP Client to communicate with the MCP server over HTTP using the Streamable HTTP transport.
Why do we authenticate twice?
The REST API and MCP server are separate request boundaries.

The HTTP Guard protects the Chat endpoint, while the MCP JWT Verifier independently protects the MCP server.

This ensures that the MCP server does not blindly trust incoming requests.
Does the Chat Service use AI?
No.

The Chat Service is rule-based. It uses predefined keywords and conditions to identify the user's intention and select the correct MCP capability.

There is no LLM or AI model involved.
11. Final Summary
The project demonstrates how to integrate MCP into an existing NestJS application without replacing its REST API or authentication system.

The REST API remains responsible for traditional operations such as creating orders and retrieving order information.

The MCP server exposes selected order functionality through Tools and Resources.

The Chat Service provides a simple natural-language interface that translates user messages into MCP operations.

The most important architectural points are:
1. Existing authentication is reused.
2. The MCP server independently verifies Access Tokens.
3. User identity is extracted from the verified token, not from request data.
4. The Chat Service is rule-based and does not require an AI model.
5. MCP Tools execute operations, while Resources expose readable data.
6. The Orders Service remains responsible for business logic and ownership checks.
7. The existing REST API continues to work alongside MCP.
The main goal is to demonstrate how an existing NestJS application can expose its business functionality through MCP while preserving its current architecture, authentication, and security rules.
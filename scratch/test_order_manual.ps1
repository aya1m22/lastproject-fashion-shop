$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
# 1. Login as user
Invoke-WebRequest -Uri "http://localhost:3000/api/oauth/mock-login?role=user" -WebSession $session -Method Get

# 2. Create order via tRPC (mocked call)
# The tRPC call is a POST to /api/trpc/orders.create?batch=1
# Payload: {"0":{"json":{"items":[{"productId":1,"quantity":1}],"totalPrice":120}}}

$payload = '{"0":{"json":{"items":[{"productId":1,"quantity":1}],"totalPrice":120}}}'
Invoke-WebRequest -Uri "http://localhost:3000/api/trpc/orders.create?batch=1" -WebSession $session -Method Post -Body $payload -ContentType "application/json"

Write-Host "Order creation request sent."

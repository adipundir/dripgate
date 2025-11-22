# DripGate Agent Integration Specification

## Overview

DripGate implements the **HTTP 402 Payment Required** protocol to create a standardized paywall for the Agentic Web. This document describes how AI Agents can autonomously discover, pay for, and access gated content.

## HTTP 402 Protocol

The HTTP 402 status code indicates that payment is required to access the requested resource. DripGate uses this standard to enable seamless payment flows for both human users and AI agents.

## API Endpoint

### Reveal Content

**Endpoint:** `POST /api/drip/{listingId}/reveal`

**Headers:**
- `Content-Type: application/json`
- `x-payment-tx-hash: {transactionHash}` (optional, required after payment)

**Response Codes:**

#### 402 Payment Required
```json
{
  "error": "Payment Required",
  "paymentContext": {
    "chainId": 137,
    "recipient": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    "amount": "5.00",
    "token": "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359"
  }
}
```

#### 200 Success (After Payment)
```json
{
  "status": "unlocked",
  "dripUrl": "https://gateway.lighthouse.storage/ipfs/bafybeihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku"
}
```

## Agent Integration Flow

### Step 1: Request Content

The agent makes an initial request to the reveal endpoint without a payment token:

```python
import requests

listing_id = "1"
response = requests.post(
    f"https://dripgate.example.com/api/drip/{listing_id}/reveal",
    headers={"Content-Type": "application/json"}
)
```

### Step 2: Detect Payment Requirement

If the response status is 402, the agent extracts the payment context:

```python
if response.status_code == 402:
    payment_data = response.json()
    payment_context = payment_data["paymentContext"]
    
    chain_id = payment_context["chainId"]  # 137 (Polygon)
    recipient = payment_context["recipient"]
    amount = payment_context["amount"]  # "5.00"
    token_address = payment_context["token"]  # USDC on Polygon
```

### Step 3: Execute Payment

The agent uses its wallet to send USDC on Polygon:

```python
from web3 import Web3
from eth_account import Account

# Initialize Web3 with Polygon RPC
w3 = Web3(Web3.HTTPProvider("https://polygon-rpc.com"))

# Load agent's wallet
private_key = os.getenv("AGENT_PRIVATE_KEY")
account = Account.from_key(private_key)

# USDC contract address on Polygon
usdc_address = "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359"

# USDC ABI (transfer function)
usdc_abi = [{
    "constant": False,
    "inputs": [
        {"name": "_to", "type": "address"},
        {"name": "_value", "type": "uint256"}
    ],
    "name": "transfer",
    "outputs": [{"name": "", "type": "bool"}],
    "type": "function"
}]

# Create contract instance
usdc_contract = w3.eth.contract(address=usdc_address, abi=usdc_abi)

# Convert amount to wei (USDC has 6 decimals)
amount_wei = int(float(amount) * 10**6)

# Build transaction
tx = usdc_contract.functions.transfer(
    recipient,
    amount_wei
).build_transaction({
    "from": account.address,
    "nonce": w3.eth.get_transaction_count(account.address),
    "gas": 100000,
    "gasPrice": w3.eth.gas_price
})

# Sign and send
signed_tx = account.sign_transaction(tx)
tx_hash = w3.eth.send_raw_transaction(signed_tx.rawTransaction)

# Wait for confirmation
receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
transaction_hash = receipt["transactionHash"].hex()
```

### Step 4: Retry with Payment Proof

After payment is confirmed, retry the request with the transaction hash:

```python
# Wait a moment for transaction to propagate
import time
time.sleep(2)

# Retry request with payment proof
response = requests.post(
    f"https://dripgate.example.com/api/drip/{listing_id}/reveal",
    headers={
        "Content-Type": "application/json",
        "x-payment-tx-hash": transaction_hash
    }
)

if response.status_code == 200:
    data = response.json()
    content_url = data["dripUrl"]
    # Agent can now access the content
    content = requests.get(content_url)
```

## Complete Agent Example (Python)

```python
import requests
import os
from web3 import Web3
from eth_account import Account

class DripGateAgent:
    def __init__(self, private_key: str, rpc_url: str = "https://polygon-rpc.com"):
        self.w3 = Web3(Web3.HTTPProvider(rpc_url))
        self.account = Account.from_key(private_key)
        self.usdc_address = "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359"
        self.usdc_abi = [{
            "constant": False,
            "inputs": [
                {"name": "_to", "type": "address"},
                {"name": "_value", "type": "uint256"}
            ],
            "name": "transfer",
            "outputs": [{"name": "", "type": "bool"}],
            "type": "function"
        }]
    
    def unlock_content(self, listing_id: str, base_url: str = "https://dripgate.example.com"):
        # Step 1: Request content
        response = requests.post(
            f"{base_url}/api/drip/{listing_id}/reveal",
            headers={"Content-Type": "application/json"}
        )
        
        # Step 2: Check if payment required
        if response.status_code == 402:
            payment_data = response.json()
            payment_context = payment_data["paymentContext"]
            
            # Step 3: Execute payment
            tx_hash = self._send_payment(payment_context)
            
            # Step 4: Retry with payment proof
            response = requests.post(
                f"{base_url}/api/drip/{listing_id}/reveal",
                headers={
                    "Content-Type": "application/json",
                    "x-payment-tx-hash": tx_hash
                }
            )
        
        if response.status_code == 200:
            data = response.json()
            return data["dripUrl"]
        else:
            raise Exception(f"Failed to unlock content: {response.status_code}")
    
    def _send_payment(self, payment_context: dict) -> str:
        usdc_contract = self.w3.eth.contract(
            address=self.usdc_address,
            abi=self.usdc_abi
        )
        
        amount_wei = int(float(payment_context["amount"]) * 10**6)
        
        tx = usdc_contract.functions.transfer(
            payment_context["recipient"],
            amount_wei
        ).build_transaction({
            "from": self.account.address,
            "nonce": self.w3.eth.get_transaction_count(self.account.address),
            "gas": 100000,
            "gasPrice": self.w3.eth.gas_price
        })
        
        signed_tx = self.account.sign_transaction(tx)
        tx_hash = self.w3.eth.send_raw_transaction(signed_tx.rawTransaction)
        receipt = self.w3.eth.wait_for_transaction_receipt(tx_hash)
        
        return receipt["transactionHash"].hex()

# Usage
agent = DripGateAgent(private_key=os.getenv("AGENT_PRIVATE_KEY"))
content_url = agent.unlock_content("1")
print(f"Content available at: {content_url}")
```

## LangChain Integration Example

```python
from langchain.tools import BaseTool
from typing import Optional

class DripGateUnlockTool(BaseTool):
    name = "unlock_dripgate_content"
    description = "Unlocks gated content from DripGate by paying the required fee"
    
    def __init__(self, agent_wallet_private_key: str):
        super().__init__()
        self.agent = DripGateAgent(agent_wallet_private_key)
    
    def _run(self, listing_id: str) -> str:
        """Unlock content by listing ID"""
        try:
            content_url = self.agent.unlock_content(listing_id)
            return f"Content unlocked successfully. URL: {content_url}"
        except Exception as e:
            return f"Error unlocking content: {str(e)}"
    
    async def _arun(self, listing_id: str) -> str:
        """Async version"""
        return self._run(listing_id)

# Add to LangChain agent
from langchain.agents import initialize_agent

unlock_tool = DripGateUnlockTool(agent_wallet_private_key="...")
agent = initialize_agent(
    tools=[unlock_tool],
    llm=llm,
    agent="zero-shot-react-description"
)

# Agent can now autonomously unlock content
result = agent.run("Unlock DripGate listing ID 1")
```

## Network Configuration

### Polygon PoS (Mainnet)
- **Chain ID:** 137
- **RPC URL:** `https://polygon-rpc.com`
- **USDC Address:** `0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359`
- **USDC Decimals:** 6
- **Block Explorer:** https://polygonscan.com

### Testnet (For Development)
- **Chain ID:** 80001 (Mumbai)
- **RPC URL:** `https://rpc-mumbai.maticvigil.com`
- **Test USDC:** Use test tokens or deploy your own

## Security Considerations

1. **Transaction Verification:** In production, the API should verify transactions on-chain before revealing content
2. **Rate Limiting:** Implement rate limiting to prevent abuse
3. **Wallet Security:** Agents should use secure key management (HSM, hardware wallets, or secure key storage)
4. **Gas Estimation:** Always estimate gas before sending transactions
5. **Error Handling:** Implement robust error handling for network failures and transaction reverts

## Error Handling

Common error scenarios:

- **402 Payment Required:** Normal flow, proceed with payment
- **404 Not Found:** Invalid listing ID
- **500 Internal Server Error:** Server issue, retry after delay
- **Transaction Reverted:** Check balance, gas price, or contract state

## Best Practices

1. **Check Balance First:** Verify sufficient USDC balance before attempting payment
2. **Gas Optimization:** Use appropriate gas limits and prices
3. **Transaction Monitoring:** Monitor transaction status and handle failures
4. **Retry Logic:** Implement exponential backoff for failed requests
5. **Content Caching:** Cache unlocked content URLs to avoid re-payment

## Support

For questions or issues with agent integration, please refer to:
- DripGate API Documentation
- Polygon Developer Docs: https://docs.polygon.technology/
- HTTP 402 Protocol Specification

---

**Built for the Agentic Web** • **Powered by HTTP 402 Protocol**


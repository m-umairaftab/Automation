const ethers = require("ethers");

// BSC Testnet RPC URL
const BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-1-s1.binance.org:8545";

// Sender's private key (for BSC Testnet) - Make sure to keep this secret!
const senderPrivateKey = ""; // Replace with your BSC Testnet private key

// Token contract address (e.g., USDT on BSC Testnet)
// Example USDT Testnet Contract Address: 0x55d398326f99059ff775485246999027b3197955
const tokenContractAddress = "0xccf333f913cc3de37b05de0087489907265ef524"; // Replace with your ERC-20 token contract address

// ERC-20 ABI (Minimal ABI required to send tokens)
const erc20Abi = [
  "function transfer(address to, uint amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
];

// Initialize the provider for BSC Testnet
const provider = new ethers.JsonRpcProvider(BSC_TESTNET_RPC_URL);

// Initialize the wallet (signer) using the sender's private key and provider
const wallet = new ethers.Wallet(senderPrivateKey, provider);

// Function to send ERC-20 tokens
async function sendERC20(recipientAddress, amountInTokens) {
  // for (let i = 0; i < 11; i++) {
  try {
    // Create a contract instance for the ERC-20 token
    const tokenContract = new ethers.Contract(
      tokenContractAddress,
      erc20Abi,
      wallet
    );

    // Get the sender's token balance
    const balance = await tokenContract.balanceOf(wallet.address);
    console.log(
      `Your Token Balance: ${ethers.formatUnits(balance, 18)} Tokens`
    ); // Assuming 18 decimal places

    // Convert token amount to the smallest unit (Wei)
    const amountInWei = ethers.parseUnits(amountInTokens.toString(), 18); // Assuming 18 decimals for the token

    // Create the transaction to transfer tokens
    const tx = await tokenContract.transfer(recipientAddress, amountInWei);
    console.log("Transaction Hash:", tx.hash);

    // Wait for the transaction to be mined/confirmed
    const receipt = await tx.wait();
    console.log("Transaction Confirmed:", receipt);
  } catch (error) {
    console.error("Transaction failed:", error);
  }
  // }
}

// Example Usage
const recipientAddress = "0xa0Cc1131408dF50A8B387781a3256Ec7Fa8f6fcA"; // Replace with recipient's testnet address
const amountInTokens = 10; // Amount of tokens to send (e.g., 10 Tokens)

sendERC20(recipientAddress, amountInTokens);

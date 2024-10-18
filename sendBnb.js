// sendBNB.js
const ethers = require("ethers");

// BSC Testnet RPC URL
const BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-1-s1.binance.org:8545";

// Sender's private key (for BSC Testnet) - Make sure to keep this secret!
const senderPrivateKey = "";

// Initialize the provider for BSC Testnet
const provider = new ethers.JsonRpcProvider(BSC_TESTNET_RPC_URL);

// Initialize the wallet (signer) using the sender's private key and provider
const wallet = new ethers.Wallet(senderPrivateKey, provider);

// Function to connect and send BNB
async function sendBNB(recipientAddress, amountInBNB) {
  try {
    // Get the wallet's BNB balance
    const balance = await provider.getBalance(wallet.address);
    console.log(`Your BNB Balance: ${ethers.formatEther(balance)} BNB`);

    // Convert BNB amount to Wei (smallest unit)
    const amountInWei = ethers.parseEther(amountInBNB.toString());

    // Create the transaction object
    const tx = {
      to: recipientAddress, // Recipient's address
      value: amountInWei, // Amount of BNB to send
      gasPrice: ethers.parseUnits("10", "gwei"), // Set gas price
      gasLimit: 21000, // Basic gas limit for a BNB transfer
    };

    console.log("Sending transaction...");

    // Send the transaction and get the transaction response
    const txResponse = await wallet.sendTransaction(tx);

    console.log("Transaction Hash:", txResponse.hash);

    // Wait for the transaction to be mined/confirmed
    const receipt = await txResponse.wait();
    console.log("Transaction Confirmed:", receipt);
  } catch (error) {
    console.error("Transaction failed:", error);
  }
}

// Example Usage
const recipientAddress = "0x02ccc16c9433Ac8788555e999Fe0b6b1241a4A1c"; // Replace with recipient testnet address
const amountInBNB = 0.3; // Amount of BNB to send (e.g., 0.01 BNB)

sendBNB(recipientAddress, amountInBNB);

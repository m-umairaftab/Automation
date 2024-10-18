const ethers = require("ethers");

// BSC Testnet RPC URL
const BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-1-s1.binance.org:8545";

// Sender's private key (for BSC Testnet) - Make sure to keep this secret!
const senderPrivateKey = "";

// Initialize the provider for BSC Testnet
const provider = new ethers.JsonRpcProvider(BSC_TESTNET_RPC_URL);

// Initialize the wallet (signer) using the sender's private key and provider
const wallet = new ethers.Wallet(senderPrivateKey, provider);

// Function to connect and send the maximum BNB amount (minus gas fees)
async function sendMaxBNB(recipientAddress) {
  try {
    // Get the wallet's current BNB balance
    const balance = await provider.getBalance(wallet.address);
    console.log(`Your BNB Balance: ${ethers.formatEther(balance)} BNB`);

    // Get the current gas price using getFeeData()
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice; // Get gas price from fee data
    const gasLimit = 21000; // Standard gas limit for a BNB transfer

    // Calculate the total gas fee in Wei (gasPrice * gasLimit)
    const gasFee = gasPrice * BigInt(gasLimit);

    // Check if the balance is greater than the gas fee
    if (balance <= gasFee) {
      console.log("Insufficient balance to cover gas fees.");
      return;
    }

    // Calculate the maximum amount to send by subtracting the gas fee from the balance
    const maxAmountToSend = balance - gasFee;

    // Create the transaction object
    const tx = {
      to: recipientAddress, // Recipient's address
      value: maxAmountToSend, // The remaining amount after deducting gas fee
      gasPrice: gasPrice, // Set the gas price dynamically
      gasLimit: gasLimit, // Basic gas limit for BNB transfer
    };

    console.log("Sending maximum transaction...");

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
const recipientAddress = "0xB080e08F3d1D9a29297Ab52dE7950587eABc5186"; // Replace with recipient testnet address

sendMaxBNB(recipientAddress);

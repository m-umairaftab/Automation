const { ethers } = require("ethers");

// BSC Testnet RPC URL
const BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-1-s1.binance.org:8545";

// Initialize the provider for BSC Testnet
const provider = new ethers.JsonRpcProvider(BSC_TESTNET_RPC_URL);

// Mnemonic phrase to generate child wallets
const mnemonic = "";

// Function to send maximum BNB from one wallet to another
async function sendMaxBNB(senderWallet, recipientAddress) {
  try {
    // Get the sender wallet's current BNB balance
    const balance = await provider.getBalance(senderWallet.address);
    console.log(
      `Sender Wallet (${
        senderWallet.address
      }) BNB Balance: ${ethers.formatEther(balance)} BNB`
    );

    // Get the current gas price using getFeeData()
    const feeData = await provider.getFeeData();
    const gasPrice = feeData.gasPrice; // Get gas price from fee data
    const gasLimit = 21000; // Standard gas limit for a BNB transfer

    // Calculate the total gas fee in Wei (gasPrice * gasLimit)
    const gasFee = gasPrice * BigInt(gasLimit);

    // Check if the balance is greater than the gas fee
    if (balance <= gasFee) {
      console.log("Insufficient balance to cover gas fees for this wallet.");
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

    console.log(
      `Sending max BNB from ${senderWallet.address} to ${recipientAddress}`
    );

    // Send the transaction and get the transaction response
    const txResponse = await senderWallet.sendTransaction(tx);

    console.log("Transaction Hash:", txResponse.hash);

    // Wait for the transaction to be mined/confirmed
    const receipt = await txResponse.wait();
    console.log("Transaction Confirmed:", receipt);
  } catch (error) {
    console.error("Transaction failed:", error);
  }
}

// Main function to handle sending BNB between child wallets
async function sendBetweenChildWallets() {
  // Generate 10 child wallets from the mnemonic
  const childWallets = [];
  for (let i = 0; i < 11; i++) {
    const childWallet = ethers.HDNodeWallet.fromPhrase(
      mnemonic,
      `m/44'/60'/0'/0/${i}`
    ).connect(provider); // Connect each wallet to the provider
    console.log(`Child Wallet ${i + 1} Address:`, childWallet.address);
    childWallets.push(childWallet);
  }

  // Sequentially send BNB from each child wallet to the next one
  for (let i = 0; i < childWallets.length - 1; i++) {
    //   for (let i = childWallets.length - 1; i > 0; i--) {
    const senderWallet = childWallets[i];
    const recipientWallet = childWallets[i + 1];
    // const recipientWallet = childWallets[i - 1];
    await sendMaxBNB(senderWallet, recipientWallet.address);
  }

  console.log("All transactions completed.");
}

// Run the function to initiate the transfers
sendBetweenChildWallets();

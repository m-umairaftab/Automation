const ethers = require("ethers");

// BSC Testnet RPC URL
const BSC_TESTNET_RPC_URL = "https://data-seed-prebsc-1-s1.binance.org:8545";

// Sender's private key
const senderPrivateKey = "";

// Correct PancakeSwap Router v2 address on BSC Testnet
const pancakeSwapRouterAddress = "0x9ac64cc6e4415144c455bd8e4837fea55603e5c3"; // Correct PancakeSwap Testnet Router

// USDT token contract address on BSC Testnet
const usdtTokenAddress = "0x8d008B313C1d6C7fE2982F62d32Da7507cF43551";

// PancakeSwap Router ABI (relevant parts)
const pancakeSwapRouterAbi = [
  "function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) payable returns (uint[] memory amounts)",
];

// Initialize the provider for BSC Testnet
const provider = new ethers.JsonRpcProvider(BSC_TESTNET_RPC_URL);

// Initialize the wallet (signer) using the sender's private key and provider
const wallet = new ethers.Wallet(senderPrivateKey, provider);

// Function to swap BNB for USDT
async function swapBNBForUSDT(amountInBNB) {
  try {
    // Create a contract instance for the PancakeSwap Router
    const pancakeSwapRouter = new ethers.Contract(
      pancakeSwapRouterAddress,
      pancakeSwapRouterAbi,
      wallet
    );

    // Define the path for the swap: BNB to USDT
    const path = [ethers.ZeroAddress, usdtTokenAddress]; // Use ZeroAddress for BNB

    // Minimum amount of USDT to receive (set to 0 for simplicity)
    const amountOutMin = 0;

    // Set a deadline for the transaction (e.g., 20 minutes from now)
    const deadline = Math.floor(Date.now() / 1000) + 60 * 20;

    console.log("Swapping BNB for USDT...");

    // Execute the swap
    const tx = await pancakeSwapRouter.swapExactETHForTokens(
      amountOutMin,
      path,
      wallet.address,
      deadline,
      {
        value: ethers.parseEther(amountInBNB.toString()),
        gasLimit: 300000, // Adjust gas limit based on the transaction complexity
      }
    );

    console.log("Transaction Hash:", tx.hash);

    // Wait for the transaction to be mined/confirmed
    const receipt = await tx.wait();
    console.log("Transaction Confirmed:", receipt);
  } catch (error) {
    console.error("Swap failed:", error);
  }
}

// Example Usage
const amountInBNB = 0.01; // Amount of BNB to swap (e.g., 0.01 BNB)

swapBNBForUSDT(amountInBNB);

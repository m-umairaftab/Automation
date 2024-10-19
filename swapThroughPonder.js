const { ethers } = require("ethers");
const { axios } = require("./axios");
const { generateUrlParams } = require("./generateUrlParams");
const { handleInputAmount } = require("./handleInputAmount");

const POLYGON_RPC_URL = "https://polygon.llamarpc.com";

const senderPrivateKey = "";

const provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);

const wallet = new ethers.Wallet(senderPrivateKey, provider);

const SERVER_END_POINTS = {
  GET_QUOTES: "quote",
  GET_TRANSACTION_DATA: "advanced/stepTransaction",
  TX: "add/tx",
};

// New function to handle token approval if swapping ERC20
const approveToken = async (tokenAddress, spender, amount) => {
  const erc20Abi = [
    "function approve(address spender, uint256 amount) public returns (bool)",
    "function decimals() public view returns (uint8)",
    "function symbol() public view returns (string)",
    "function allowance(address owner, address spender) public view returns (uint256)",
  ];

  const tokenContract = new ethers.Contract(tokenAddress, erc20Abi, wallet);

  try {
    // Check the token's decimals and symbol
    const decimals = await tokenContract.decimals();
    const decimalsAsNumber = Number(decimals);
    const originalAmount = ethers.formatUnits(amount, decimalsAsNumber);
    const symbol = await tokenContract.symbol();

    // Check the current allowance
    const allowance = await tokenContract.allowance(wallet.address, spender);
    const allowanceAsNumber = ethers.formatUnits(allowance, decimalsAsNumber);

    console.log("====================================");
    console.log("allowance:", allowanceAsNumber);
    console.log("amount:", originalAmount);
    console.log("====================================");
    console.log(`Current allowance for ${symbol}:`, allowanceAsNumber);

    // Only approve if the current allowance is less than the amount required
    if (allowanceAsNumber < originalAmount) {
      console.log(
        `Approving ${originalAmount} ${symbol} for spender: ${spender}`
      );

      const approveTx = await tokenContract.approve(spender, amount);
      console.log("Approval transaction sent:", approveTx.hash);

      const receipt = await approveTx.wait();
      console.log("Approval confirmed:", receipt);
    } else {
      console.log(`Sufficient allowance for ${symbol}, no need to approve.`);
    }
  } catch (error) {
    console.error("Approval failed:", error);
    throw error;
  }
};

const fetchQuotes = async (quotePayload) => {
  try {
    const url = `${SERVER_END_POINTS.GET_QUOTES}?${generateUrlParams(
      quotePayload
    )}`;
    const response = await axios.get(url);
    return response;
  } catch (error) {
    console.error("Failed to fetch quotes:", error);
    throw error;
  }
};

const getTransactionData = async (queryData) => {
  try {
    const response = await axios.post(
      SERVER_END_POINTS.GET_TRANSACTION_DATA,
      queryData.step
    );

    return response;
  } catch (error) {
    console.error("Error fetching transaction data:", error.message);
    throw error;
  }
};

// Send the transaction to execute the swap and obtain the transaction hash
const sendTransaction = async (transactionData) => {
  try {
    const tx = {
      from: transactionData.from,
      to: transactionData.to,
      data: transactionData.data, // Swap data obtained from getTransactionData
      value: transactionData.value,
      gasLimit: transactionData.gasLimit,
      gasPrice: transactionData.gasPrice,
    };

    console.log("Sending swap transaction...");
    const txResponse = await wallet.sendTransaction(tx);
    console.log("Transaction Hash:", txResponse.hash);

    const receipt = await txResponse.wait();
    console.log("Transaction confirmed:", receipt);

    return txResponse.hash;
  } catch (error) {
    console.error("Transaction failed:", error);
    throw error;
  }
};

// New function to handle TX API request
const storeTransaction = async (transactionPayload) => {
  try {
    const response = await axios.post(SERVER_END_POINTS.TX, transactionPayload);
    return response;
  } catch (error) {
    console.error("Error sending transaction data:", error.message);
    throw error;
  }
};

// Main function to execute the flow
const executeTransactions = async (numberOfTx) => {
  const quotePayload = {
    fromChain: 137,
    toChain: 137,
    fromToken: "0xc2132d05d31c914a87c6611c10748aeb04b58e8f",
    toToken: "0x0000000000000000000000000000000000000000",
    fromAmount: handleInputAmount(0.01, 6),
    slippage: 0.005,
    order: "Economical",
    isForRefuel: false,
    fromAddress: wallet.address,
  };

  for (let i = 0; i < numberOfTx; i++) {
    console.log(`Executing transaction ${i + 1} of ${numberOfTx}`);

    try {
      const quotes = await fetchQuotes(quotePayload);
      // Get the first step from the fetched quotes
      const firstStep = quotes[0]?.steps[0];

      if (!firstStep) {
        throw new Error("No steps found in quotes.");
      }

      const fromToken = firstStep.action.fromToken.address;
      const approvalAddress = firstStep.estimate.approvalAddress;

      const queryData = {
        step: firstStep,
      };

      const transactionData = await getTransactionData(queryData);

      // Check if `fromToken` is not native (indicating an ERC20 swap)
      if (fromToken !== "0x0000000000000000000000000000000000000000") {
        // Approve the spender for the required amount
        await approveToken(fromToken, approvalAddress, quotePayload.fromAmount);
      }

      // Extract the dynamic hash from transactionData
      const txHash = await sendTransaction(transactionData);
      console.log("Swap Transaction Hash:", txHash);

      // Prepare the payload for the TX API using the dynamic hash
      const transactionPayload = {
        fromChainId: 137,
        toChainId: 137,
        hash: txHash,
        isPreTx: false,
      };

      const txResponse = await storeTransaction(transactionPayload);
      console.log(
        "Transaction successfully sent for transaction number:",
        i + 1
      );
    } catch (error) {
      console.error("Error:", error);
    }
  }
};

// Execute Transaction...
executeTransactions(1);

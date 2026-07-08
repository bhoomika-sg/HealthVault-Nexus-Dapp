require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { PRIVATE_KEY, POLYGON_AMOY_RPC_URL } = process.env;
const normalizedPrivateKey = (PRIVATE_KEY || "").replace(/^0x/, "").trim();
const amoyAccounts = /^[0-9a-fA-F]{64}$/.test(normalizedPrivateKey)
  ? [`0x${normalizedPrivateKey}`]
  : [];

module.exports = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  defaultNetwork: "hardhat",
  networks: {
    hardhat: {
      chainId: 31337
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337
    },
    amoy: {
      url: POLYGON_AMOY_RPC_URL || "",
      chainId: 80002,
      accounts: amoyAccounts
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};

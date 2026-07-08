import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain, http } from "viem";
import { polygonAmoy } from "viem/chains";

const localhost = defineChain({
  id: 31337,
  name: "Hardhat Localhost",
  nativeCurrency: { name: "Ethereum", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: {
      http: ["http://127.0.0.1:8545"]
    }
  },
  blockExplorers: {
    default: {
      name: "Localhost",
      url: "http://127.0.0.1:8545"
    }
  }
});

const projectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "healthvault-nexus-demo";

export const config = getDefaultConfig({
  appName: "HealthVault Nexus",
  projectId,
  chains: [localhost, polygonAmoy],
  transports: {
    [localhost.id]: http(),
    [polygonAmoy.id]: http()
  },
  ssr: false
});

export { localhost };


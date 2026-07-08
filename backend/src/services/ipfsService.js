import axios from "axios";
import FormData from "form-data";
import { env } from "../config/env.js";

export async function uploadBufferToWeb3Storage(buffer, fileName, contentType = "application/octet-stream") {
  if (!env.web3StorageToken) {
    return {
      cid: "demo-cid-no-token-configured",
      gatewayUrl: `${env.ipfsGateway}demo-cid-no-token-configured`,
      provider: "mock"
    };
  }

  const form = new FormData();
  form.append("file", buffer, {
    filename: fileName,
    contentType
  });

  const response = await axios.post("https://api.web3.storage/upload", form, {
    headers: {
      Authorization: `Bearer ${env.web3StorageToken}`,
      ...form.getHeaders()
    },
    maxBodyLength: Infinity
  });

  return {
    cid: response.data.cid,
    gatewayUrl: `${env.ipfsGateway}${response.data.cid}`,
    provider: "web3.storage"
  };
}


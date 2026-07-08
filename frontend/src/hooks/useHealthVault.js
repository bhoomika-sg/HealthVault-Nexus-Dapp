import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { readContract, waitForTransactionReceipt, writeContract } from "@wagmi/core";
import { useAccount } from "wagmi";
import { fetchApi, uploadArchive } from "../lib/api";
import deployment from "../lib/contracts/healthvault-nexus.json";
import { config } from "../lib/wagmi";

function hasDeployment() {
  return Boolean(deployment.address && deployment.abi?.length);
}

export function useWalletRole() {
  const { address } = useAccount();

  return useQuery({
    queryKey: ["wallet-role", address],
    enabled: Boolean(address && hasDeployment()),
    queryFn: async () => {
      const role = await readContract(config, {
        address: deployment.address,
        abi: deployment.abi,
        functionName: "roles",
        args: [address]
      });

      const [snapshot, traceLedger, memberRequests, practitionerRequests] = await Promise.all([
        readContract(config, {
          address: deployment.address,
          abi: deployment.abi,
          functionName: "getParticipantSnapshot",
          args: [address]
        }),
        readContract(config, {
          address: deployment.address,
          abi: deployment.abi,
          functionName: "getTraceLedger",
          args: [address]
        }).catch(() => []),
        readContract(config, {
          address: deployment.address,
          abi: deployment.abi,
          functionName: "getAccessRequestsForMember",
          args: [address]
        }).catch(() => []),
        readContract(config, {
          address: deployment.address,
          abi: deployment.abi,
          functionName: "getAccessRequestsForPractitioner",
          args: [address]
        }).catch(() => [])
      ]);

      return {
        role,
        snapshot,
        traceLedger,
        memberRequests,
        practitionerRequests
      };
    }
  });
}

export function useMemberArchives(targetWallet) {
  const { address } = useAccount();

  return useQuery({
    queryKey: ["member-archives", targetWallet, address],
    enabled: Boolean(targetWallet),
    queryFn: async () => {
      const apiArchives = await fetchApi(`/archives?wallet=${targetWallet}`);

      if (!hasDeployment() || !address) {
        return apiArchives;
      }

      try {
        const chainArchives = await readContract(config, {
          address: deployment.address,
          abi: deployment.abi,
          functionName: "getMemberArchives",
          args: [targetWallet]
        });
        return chainArchives.length ? chainArchives : apiArchives;
      } catch {
        return apiArchives;
      }
    }
  });
}

export function usePractitionerArchives() {
  const { address } = useAccount();

  return useQuery({
    queryKey: ["practitioner-archives", address],
    enabled: Boolean(address),
    queryFn: async () => {
      const apiArchives = await fetchApi("/archives");

      if (!hasDeployment() || !address) {
        return apiArchives.filter((archive) => archive.uploadedBy?.toLowerCase() === address.toLowerCase());
      }

      try {
        const chainArchives = await readContract(config, {
          address: deployment.address,
          abi: deployment.abi,
          functionName: "getAccessibleArchivesForPractitioner"
        });
        return chainArchives.length ? chainArchives : apiArchives;
      } catch {
        return apiArchives.filter((archive) => archive.uploadedBy?.toLowerCase() === address.toLowerCase());
      }
    }
  });
}

export function useParticipants() {
  return useQuery({
    queryKey: ["participants"],
    queryFn: () => fetchApi("/participants")
  });
}

export function useContractCatalog() {
  return useQuery({
    queryKey: ["contract-catalog"],
    queryFn: () => fetchApi("/contract")
  });
}

export function useTraceLedger(wallet) {
  return useQuery({
    queryKey: ["trace-ledger", wallet],
    enabled: Boolean(wallet),
    queryFn: () => fetchApi(`/trace-ledger/${wallet}`)
  });
}

async function submitContractWrite(functionName, args) {
  const hash = await writeContract(config, {
    address: deployment.address,
    abi: deployment.abi,
    functionName,
    args
  });

  await waitForTransactionReceipt(config, { hash });
  return hash;
}

export function useHealthVaultActions() {
  const queryClient = useQueryClient();
  const { address } = useAccount();
  const [lastHash, setLastHash] = useState("");

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["wallet-role", address] }),
      queryClient.invalidateQueries({ queryKey: ["participants"] }),
      queryClient.invalidateQueries({ queryKey: ["member-archives"] }),
      queryClient.invalidateQueries({ queryKey: ["trace-ledger"] })
    ]);
  };

  const onboarding = useMutation({
    mutationFn: async ({ role, displayName, specialty, metadataURI }) => {
      if (!hasDeployment()) {
        return "deployment-missing";
      }
      const fn = role === "member" ? "onboardMember" : "registerPractitioner";
      const args = role === "member" ? [displayName, metadataURI] : [displayName, specialty, metadataURI];
      return submitContractWrite(fn, args);
    },
    onSuccess: async (hash) => {
      setLastHash(hash);
      await invalidate();
    }
  });

  const approvePractitioner = useMutation({
    mutationFn: async ({ wallet, approved }) => submitContractWrite("approvePractitioner", [wallet, approved]),
    onSuccess: async (hash) => {
      setLastHash(hash);
      await invalidate();
    }
  });

  const respondToRequest = useMutation({
    mutationFn: async ({ requestId, approved }) => submitContractWrite("respondToAccessRequest", [BigInt(requestId), approved]),
    onSuccess: async (hash) => {
      setLastHash(hash);
      await invalidate();
    }
  });

  const requestAccess = useMutation({
    mutationFn: async ({ memberWallet, note }) => submitContractWrite("requestAccess", [memberWallet, note]),
    onSuccess: async (hash) => {
      setLastHash(hash);
      await invalidate();
    }
  });

  const revokeAccess = useMutation({
    mutationFn: async (wallet) => submitContractWrite("revokePractitionerAccess", [wallet]),
    onSuccess: async (hash) => {
      setLastHash(hash);
      await invalidate();
    }
  });

  const uploadHealthArchive = useMutation({
    mutationFn: async ({ memberWallet, title, archiveType, file }) => {
      const uploaded = await uploadArchive(file);

      if (!hasDeployment()) {
        return uploaded;
      }

      const hash = await submitContractWrite("addHealthArchive", [memberWallet, uploaded.cid, title, archiveType]);
      return { ...uploaded, hash };
    },
    onSuccess: async (payload) => {
      setLastHash(payload.hash || "");
      await invalidate();
    }
  });

  return useMemo(
    () => ({
      onboarding,
      approvePractitioner,
      respondToRequest,
      requestAccess,
      revokeAccess,
      uploadHealthArchive,
      lastHash,
      deploymentReady: hasDeployment()
    }),
    [
      onboarding,
      approvePractitioner,
      respondToRequest,
      requestAccess,
      revokeAccess,
      uploadHealthArchive,
      lastHash
    ]
  );
}

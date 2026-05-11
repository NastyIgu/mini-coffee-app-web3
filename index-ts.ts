import {
    createWalletClient,
    custom,
    createPublicClient,
    parseEther,
    defineChain,
    formatEther,
    WalletClient,
    PublicClient,
    Chain,
} from "viem";
import "viem/window";
import { contractAddress, abi } from "./constants-ts.ts";

// DOM Elements
const connectButton = document.getElementById("connectButton") as HTMLButtonElement;
const fundButton = document.getElementById("fundButton") as HTMLButtonElement;
const ethAmountInput = document.getElementById("ethAmount") as HTMLInputElement;
const balanceButton = document.getElementById("balanceButton") as HTMLButtonElement;
const withdrawButton = document.getElementById("withdrawButton") as HTMLButtonElement;

// Typed clients
let walletClient: WalletClient;
let publicClient: PublicClient;

async function connect(): Promise<void> {
    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum),
        });
        await walletClient.requestAddresses();
        connectButton.innerHTML = "Connected";
    } else {
        connectButton.innerHTML = "Please install Metamask!";
    }
}

async function fund(): Promise<void> {
    const ethAmount: string = ethAmountInput.value;
    console.log(`funding with ${ethAmount}...`);

    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum),
        });

        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain: Chain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: "fund",
            account: connectedAccount,
            chain: currentChain,
            value: parseEther(ethAmount), // turns 1 -> 1000000000000000000
        });

        const hash = await walletClient.writeContract(request);
        console.log("Fund transaction hash:", hash);
    } else {
        connectButton.innerHTML = "Please install Metamask!";
    }
}

async function getCurrentChain(client: WalletClient): Promise<Chain> {
    const chainId: number = await client.getChainId();
    const currentChain: Chain = defineChain({
        id: chainId,
        name: "Custom Chain",
        nativeCurrency: {
            name: "Ether",
            symbol: "ETH",
            decimals: 18,
        },
        rpcUrls: {
            default: {
                http: ["http://localhost:8545"],
            },
        },
    });
    return currentChain;
}

/* getting the balance of a
wallet does not need the wallet client side,
it deals with the public client side on viem
NB: THESE ARE WAYS TO ACCESS A WALLET USING THIS FRAMEWORK */

async function getBalance(): Promise<void> {
    if (typeof window.ethereum !== "undefined") {
        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        const balance: bigint = await publicClient.getBalance({
            address: contractAddress,
        });

        console.log(formatEther(balance)); // turns 1000000000000000000 -> 1
    }
}

async function withdraw(): Promise<void> {
    console.log(`withdrawing funds`);

    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum),
        });

        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain: Chain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: "withdraw",
            account: connectedAccount,
            chain: currentChain,
        });

        const hash = await walletClient.writeContract(request);
        console.log("Withdrawal transaction hash:", hash);
    } else {
        connectButton.innerHTML = "Please install Metamask!";
    }
}

// Event listeners
connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getBalance;
withdrawButton.onclick = withdraw;
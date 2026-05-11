import { createWalletClient, custom, createPublicClient, parseEther, defineChain, formatEther } from "https://esm.sh/viem";
import { contractAddress, abi } from "./constants-js.js"


const connectButton = document.getElementById("connectButton");
const fundButton = document.getElementById("fundButton");
const ethAmountInput = document.getElementById("ethAmount");
const balanceButton = document.getElementById("balanceButton");
const withdrawButton = document.getElementById("withdrawButton");

let walletClient;
let publicClient;

async function connect() {
    if (typeof window.ethereum !== "undefined") {

        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        await walletClient.requestAddresses();
        connectButton.innerHTML = "Connected";

    } else {
        connectButton.innerHTML = "Please install Metamask!"
    }
}

async function fund() {
    const ethAmount = ethAmountInput.value;
    console.log(`funding with ${ethAmount}...`)

    if (typeof window.ethereum !== "undefined") {

        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });

        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: "fund",
            account: connectedAccount,
            chain: currentChain,
            value: parseEther(ethAmount) // turns 1 -> 1000000000000000000 


        })

        const hash = await walletClient.writeContract(request)
        console.log(hash)


    } else {
        connectButton.innerHTML = "Please install Metamask!"
    }

}


async function getCurrentChain(client) {
    const chainId = await client.getChainId()
    const currentChain = defineChain({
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
    })
    return currentChain
}

/* getting the balance of a 
wallet does not need the wallet client side,
it deals with the public cliet side on viem 
NB: THIS ARE WAYS TO ACCESS A WALLET USING THIS FRAMEWORK*/

async function getbalance() {
    if (typeof window.ethereum !== "undefined") {
        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });
        const balance = await publicClient.getBalance({
            address: contractAddress
        })
        console.log(formatEther(balance)) // turns 1000000000000000000 -> 1

    }
}

async function withdraw() {
    console.log(`withdrawing funds`)

    if (typeof window.ethereum !== "undefined") {

        walletClient = createWalletClient({
            transport: custom(window.ethereum)
        });
        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum)
        });

        const { request } = await publicClient.simulateContract({
            address: contractAddress,
            abi: abi,
            functionName: "withdraw",
            account: connectedAccount,
            chain: currentChain,
        })

        const hash = await walletClient.writeContract(request)
        console.log(" wihdrawal transaction hash : ", hash);


    } else {
        connectButton.innerHTML = "Please install Metamask!"
    }

}

connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getbalance;
withdrawButton.onclick = withdraw;

/* how to get aan anvil blockchain state on ethereum to testrun code 
 " anvil --load-state fundme-anvil.json --block-time 3 " */
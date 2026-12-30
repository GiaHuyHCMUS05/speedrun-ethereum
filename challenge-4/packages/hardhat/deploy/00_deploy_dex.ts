import { parseEther } from "viem";
import { artifacts, deployScript } from "../rocketh/deploy.js";

/**
 * Deploys "Balloons" and "DEX".
 *
 * On localhost, the deployer is a test account that is already funded.
 *
 * To deploy to a live network (e.g. `yarn deploy --network sepolia`), create a deployer account
 * with `yarn generate`, fund it, and check its balance with `yarn account`.
 */
export default deployScript(
  async ({ deploy, execute, namedAccounts, network }) => {
    const { deployer } = namedAccounts;

    const balloons = await deploy("Balloons", {
      account: deployer,
      artifact: artifacts.Balloons,
      args: [],
    });

    const dex = await deploy("DEX", {
      account: deployer,
      artifact: artifacts.DEX,
      args: [balloons.address],
    });

    // CHECKPOINT 2: Send 10 balloons to your front-end address on deploy.
    const frontendAddress = "0x734BB0CBDeE7c5AB3caEc537e2Ae6Ede75d6B30F";
    await execute(balloons, { functionName: "transfer", args: [frontendAddress, parseEther("10")], account: deployer });

    // CHECKPOINT 3: Init DEX on deploy (5 ETH/BAL on local Hardhat, 0.01 ETH/BAL on live testnets like Sepolia).
    const isLocalNetwork = network.chain.id === 31337;
    const initAmount = isLocalNetwork ? parseEther("5") : parseEther("0.01");

    console.log("Approving DEX (" + dex.address + ") to take Balloons from main account...");
    await execute(balloons, { functionName: "approve", args: [dex.address, parseEther("100")], account: deployer });
    console.log("INIT exchange...");
    await execute(dex, { functionName: "init", args: [initAmount], value: initAmount, account: deployer });
  },
  // Tags are useful if you have multiple deploy files and only want to run one of them.
  // e.g. yarn deploy --tags DEX
  { tags: ["Balloons", "DEX"] },
);

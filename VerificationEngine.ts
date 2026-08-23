// Beast System 3.0 — Verification Engine
// Signature Validation, Proof-Chain Construction, Payload Integrity Checking

import { EventBus } from "./eventbus-orchestration-layer_ebol-distributed-governance-router_beast3.0_core-module_v1.0.0";
import { IdentityContinuityEngine } from "./identity-continuity-engine_ice-persistent-lineage-governor_beast3.0_core-module_v1.0.0";
import { AuthorityChainEngine } from "./AuthorityChainEngine";

export type VerificationPacket = {
  action: any;
  lineageHash: string;
  authorityPath: string[];
  signatureValid: boolean;
  payloadValid: boolean;
  proofChain: string[];
  verificationScore: number;
  anomalies: string[];
  timestamp: number;
};

export class VerificationEngine {
  private authority: AuthorityChainEngine;

  constructor(authority: AuthorityChainEngine) {
    this.authority = authority;

    EventBus.subscribe("governance:action", (action) =>
      this.verify(action)
    );
  }

  verify(action: any) {
    const lineageHash = IdentityContinuityEngine.hashIdentity(action.actor);
    const authorityPath = this.authority.buildDelegationPath(action.actor);

    const signatureValid = this.validateSignature(action);
    const payloadValid = this.validatePayload(action);

    const proofChain = this.buildProofChain(
      lineageHash,
      authorityPath,
      signatureValid,
      payloadValid
    );

    const verificationScore = this.computeVerificationScore(
      signatureValid,
      payloadValid,
      authorityPath
    );

    const anomalies = this.detectAnomalies(
      signatureValid,
      payloadValid,
      authorityPath
    );

    const packet: VerificationPacket = {
      action,
      lineageHash,
      authorityPath,
      signatureValid,
      payloadValid,
      proofChain,
      verificationScore,
      anomalies,
      timestamp: Date.now(),
    };

    EventBus.publish("verification:packet", packet);
    return packet;
  }

  validateSignature(action: any) {
    if (!action.signature) return false;
    return action.signature.length > 10;
  }

  validatePayload(action: any) {
    if (!action.payload) return false;
    return Object.keys(action.payload).length > 0;
  }

  buildProofChain(
    lineageHash: string,
    authorityPath: string[],
    signatureValid: boolean,
    payloadValid: boolean
  ) {
    const chain: string[] = [];

    chain.push(`lineage:${lineageHash || "missing"}`);
    chain.push(`authority:${authorityPath.join("->") || "none"}`);
    chain.push(`signature:${signatureValid ? "valid" : "invalid"}`);
    chain.push(`payload:${payloadValid ? "valid" : "invalid"}`);

    return chain;
  }

  computeVerificationScore(
    signatureValid: boolean,
    payloadValid: boolean,
    authorityPath: string[]
  ) {
    const sig = signatureValid ? 1 : 0.3;
    const pay = payloadValid ? 1 : 0.4;
    const auth = authorityPath.length > 0 ? 1 : 0.5;

    return this.normalize((sig + pay + auth) / 3);
  }

  detectAnomalies(
    signatureValid: boolean,
    payloadValid: boolean,
    authorityPath: string[]
  ) {
    const anomalies: string[] = [];

    if (!signatureValid) anomalies.push("invalid signature");
    if (!payloadValid) anomalies.push("invalid payload");
    if (authorityPath.length === 0) anomalies.push("no authority path");

    return anomalies;
  }

  normalize(value: number) {
    if (value < 0) return 0;
    if (value > 1) return 1;
    return value;
  }
}

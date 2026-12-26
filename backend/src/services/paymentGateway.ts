import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export interface PaymentIntentRequest {
  orderNumber: string;
  amountInr: number;
  currency: 'INR';
  customerEmail: string;
  customerPhone: string;
}

export interface PaymentIntentResult {
  mode: 'demo' | 'live';
  provider: 'none' | 'razorpay' | 'stripe';
  status: 'demo_paid' | 'pending_capture' | 'failed';
  transactionRef: string;
  message: string;
}

export interface PaymentGatewayAdapter {
  readonly mode: 'demo' | 'live';
  readonly provider: 'none' | 'razorpay' | 'stripe';
  createDemoOrLiveCharge(req: PaymentIntentRequest): Promise<PaymentIntentResult>;
  isConfigured(): boolean;
}

export class DemoPaymentAdapter implements PaymentGatewayAdapter {
  public readonly mode = 'demo' as const;
  public readonly provider = 'none' as const;

  isConfigured(): boolean {
    return true;
  }

  async createDemoOrLiveCharge(req: PaymentIntentRequest): Promise<PaymentIntentResult> {
    const token = crypto.randomBytes(4).toString('hex').toUpperCase();
    return {
      mode: 'demo',
      provider: 'none',
      status: 'demo_paid',
      transactionRef: `DEMO-${req.orderNumber}-${token}`,
      message:
        'Demo checkout completed. No real payment was collected and no card/UPI details were requested.',
    };
  }
}

/**
 * Placeholder adapter for future authorized payment gateway integration (e.g. Razorpay).
 * Intentionally refuses live charges until official credentials are supplied and enabled.
 */
export class FutureLivePaymentAdapter implements PaymentGatewayAdapter {
  public readonly mode = 'live' as const;
  public readonly provider = 'razorpay' as const;

  isConfigured(): boolean {
    return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  }

  async createDemoOrLiveCharge(): Promise<PaymentIntentResult> {
    if (!this.isConfigured()) {
      throw new AppError(
        503,
        'Live payment gateway is not configured yet. Authorized merchant credentials are required.',
        'PAYMENT_GATEWAY_UNCONFIGURED',
      );
    }
    throw new AppError(
      501,
      'Live payment execution is disabled pending merchant verification and webhook setup.',
      'PAYMENT_GATEWAY_DISABLED',
    );
  }
}

export function getPaymentGateway(): PaymentGatewayAdapter {
  if (env.PAYMENT_MODE === 'live') {
    return new FutureLivePaymentAdapter();
  }
  return new DemoPaymentAdapter();
}

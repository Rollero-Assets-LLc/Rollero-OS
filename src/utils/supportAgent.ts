export type SupportRoleContext = 'public' | 'staff' | 'tenant' | 'manager';

export type SupportTopicCategory =
  | 'Pricing & Early Access'
  | 'Sign-In & Access'
  | 'Maintenance & Requests'
  | 'Rent & Lease'
  | 'Harborview Roles'
  | 'Corporate Email'
  | 'Products Overview'
  | 'Phone & SMS Support'
  | 'General Help';

export interface SupportAnswer {
  reply: string;
  category: SupportTopicCategory;
  escalateRecommended: boolean;
  suggestedFollowUps: string[];
}

export interface SupportQuickTopic {
  id: string;
  label: string;
  prompt: string;
}

export interface StoredSupportMessage {
  id: string;
  name: string;
  email: string;
  surface: string;
  role: SupportRoleContext;
  message: string;
  submittedAt: string;
}

export const SUPPORT_STORAGE_KEY = 'rollero_assets_support_messages';

export const SUPPORT_QUICK_TOPICS: SupportQuickTopic[] = [
  {
    id: 'early-access',
    label: 'Pricing & Early Access',
    prompt: 'Is pricing available yet, or can I follow updates during testing?',
  },
  {
    id: 'sign-in',
    label: 'Sign-In Help',
    prompt: 'How do I sign in or activate my account?',
  },
  {
    id: 'maintenance',
    label: 'Maintenance Request',
    prompt: 'How do I submit or update a maintenance request?',
  },
  {
    id: 'rent-lease',
    label: 'Pay Rent / Lease',
    prompt: 'How do I check my lease or record a rent payment?',
  },
  {
    id: 'phone-sms',
    label: 'Phone / SMS Support',
    prompt: 'Do you have a phone number or SMS support line yet?',
  },
  {
    id: 'talk-team',
    label: 'Leave a Message',
    prompt: 'I want to leave a note or question for the team.',
  },
];

export function answerSupportQuestion(
  rawInput: string,
  role: SupportRoleContext = 'public'
): SupportAnswer {
  const text = rawInput.trim().toLowerCase();

  if (!text) {
    return {
      reply:
        'Ask a quick question about testing, early access, sign-in, Davi maintenance, rent payments, or our products — or choose "Send to Team" to leave a message.',
      category: 'General Help',
      escalateRecommended: false,
      suggestedFollowUps: ['Pricing & Early Access', 'Sign-In Help', 'Phone / SMS Support'],
    };
  }

  // Pricing, sales, plans, early access, testing status
  if (
    /price|pricing|cost|how much|plan|plans|quote|buy|purchase|subscribe|subscription|sale|sales|early access|beta|waitlist|launch|testing/.test(
      text
    )
  ) {
    return {
      reply:
        'We are still finishing testing and have not finalized pricing yet, so we are not selling plans right now. We are sharing previews and gathering feedback first. Use "Send to Team" below to ask a question or leave your email for updates when pricing is ready.',
      category: 'Pricing & Early Access',
      escalateRecommended: true,
      suggestedFollowUps: ['Products Overview', 'Leave a Message'],
    };
  }

  // Phone / VoIP / SMS / Text support
  if (/phone|call|voip|sms|text message|texting|hotline|number|whatsapp|voice/.test(text)) {
    return {
      reply:
        'Live phone and SMS support are not connected yet while we finish testing. Right now, this in-app Support drawer is the fastest free way to get instant answers or leave a message. When we add SMS or voice later, we can connect a carrier line (such as SignalWire, Telnyx, or a free Textbee.dev Android gateway for small tests) with US 10DLC registration.',
      category: 'Phone & SMS Support',
      escalateRecommended: true,
      suggestedFollowUps: ['Leave a Message', 'Sign-In Help'],
    };
  }

  // Sign-in, password, activation, Google Sign-In, verification
  if (
    /sign in|signin|log in|login|password|reset|activate|first time|verify|verification|google|cant get in|can't get in|locked out|access/.test(
      text
    )
  ) {
    return {
      reply:
        'Click "Portal Sign In" in the top right of the site. You can use Google Sign-In if your email is on the invited list, or switch to the "Activate" tab to create a password for your email and verify the link sent to your inbox. Forgot your password? Use "Reset Password" on the sign-in screen.',
      category: 'Sign-In & Access',
      escalateRecommended: false,
      suggestedFollowUps: ['Harborview Roles', 'Leave a Message'],
    };
  }

  // Maintenance / work orders / repairs / Frank Romero
  if (/maintenance|repair|leak|hvac|work order|broken|fix|plumb|electrical|frank/.test(text)) {
    if (role === 'tenant') {
      return {
        reply:
          'Open the "Maintenance" tab inside your Resident Portal, choose the issue category and urgency, add a short note, and click Submit. Your request appears right away on the maintenance supervisor and property manager dashboards so you can track status updates live.',
        category: 'Maintenance & Requests',
        escalateRecommended: false,
        suggestedFollowUps: ['Pay Rent / Lease', 'Leave a Message'],
      };
    }
    return {
      reply:
        'Tenants submit repairs under the "Maintenance" tab in the Resident Portal. Requests appear instantly in the Live Tenant Queue for the maintenance supervisor (Frank Romero) and property manager (Belinda Nanez), where they can assign vendors, record costs, update status, and reply directly to the tenant.',
      category: 'Maintenance & Requests',
      escalateRecommended: false,
      suggestedFollowUps: ['Harborview Roles', 'Pay Rent / Lease'],
    };
  }

  // Rent, payments, lease, Pedro Guerrero, renewal, CSV
  if (/rent|pay|payment|ach|lease|renewal|pedro|guerrero|unit 304|csv|export|statement/.test(text)) {
    if (role === 'tenant') {
      return {
        reply:
          'Open "Rent & Payments" in your Resident Portal to review your past 12 months of payments or record a new payment. After submitting, you get an immediate confirmation number and property management can mark it Verified live. To check lease terms, open "My Lease."',
        category: 'Rent & Lease',
        escalateRecommended: false,
        suggestedFollowUps: ['Maintenance Request', 'Leave a Message'],
      };
    }
    return {
      reply:
        'Inside Davi, tenants can review lease terms and record rent payments with instant confirmation numbers (for example, Mr. Pedro Guerrero on Unit 304 · Lease LSE-19-304). Managers and owners can verify payments in the Live Tenant Queue and export annual financials, leases, maintenance, and compliance logs to CSV.',
      category: 'Rent & Lease',
      escalateRecommended: false,
      suggestedFollowUps: ['Harborview Roles', 'Maintenance Request'],
    };
  }

  // Corporate email / onboarding / staff / level 1 vs level 2
  if (/corporate email|@rolleroassets|onboard|onboarding|invite|new user|staff|level 1|level 2|permission|belinda|trevor/.test(text)) {
    return {
      reply:
        'Level 1 Partner/Admin accounts use Rollero OS to manage projects, approvals, budgets, and client invitations inside Onboarding & Clients. Level 2 Client accounts only see the specific product workspace assigned to them (for example, Davi, OmniFlow, Relay Studio, or Rollero Magazine). Custom @rolleroassets.com addresses can be added once your email host is connected.',
      category: 'Corporate Email',
      escalateRecommended: false,
      suggestedFollowUps: ['Harborview Roles', 'Sign-In Help'],
    };
  }

  // Harborview roles overview
  if (/role|roles|harborview|who is|supervisor|leasing agent|property manager|owner|dashboard/.test(text)) {
    return {
      reply:
        'The Harborview testing portfolio has five dedicated logins: Portfolio Owner (Annual Financials), Property Manager — Belinda Nanez (Live Tenant Queue), Leasing Agent — Trevor Davidson (Leasing Dashboard), Maintenance Supervisor — Frank Romero (Maintenance Dashboard), and Resident — Mr. Pedro Guerrero (Unit 304 Resident Portal).',
      category: 'Harborview Roles',
      escalateRecommended: false,
      suggestedFollowUps: ['Maintenance Request', 'Pay Rent / Lease'],
    };
  }

  // Products overview (Rollero OS, Davi, OmniFlow, Relay Studio, Rollero Magazine)
  if (/rollero|davi|omniflow|omni flow|relay|magazine|news|product|what do you do|what is/.test(text)) {
    return {
      reply:
        'ROLLERO Assets builds five connected workspaces: Rollero OS (portfolio governance, approvals, and financials), Davi Ecosystem (property operations, 20-year records, and resident portal), OmniFlow (dispatch and escalations), Relay Studio (workflow automation), and Rollero Magazine (editorial publishing). All are currently in active preview and testing before pricing is set.',
      category: 'Products Overview',
      escalateRecommended: false,
      suggestedFollowUps: ['Pricing & Early Access', 'Sign-In Help'],
    };
  }

  // Human / message / contact / team
  if (/human|person|team|contact|message|help|talk|speak|note|feedback|bug/.test(text)) {
    return {
      reply:
        role === 'tenant' || role === 'manager'
          ? 'Use "Send to Team" below to post a live message straight into the Harborview message thread. Both tenant and property management see it right away.'
          : 'Use "Send to Team" below to leave your note, question, or feedback. We are actively reviewing questions during testing and preparing updates before opening pricing.',
      category: 'General Help',
      escalateRecommended: true,
      suggestedFollowUps: ['Pricing & Early Access', 'Phone / SMS Support'],
    };
  }

  return {
    reply:
      'I did not find an exact match for that question yet, so feel free to ask another way or click "Send to Team" to leave your message directly. You can also try topics like sign-in help, testing/pricing updates, maintenance requests, rent payments, or phone/SMS support.',
    category: 'General Help',
    escalateRecommended: true,
    suggestedFollowUps: ['Pricing & Early Access', 'Sign-In Help', 'Products Overview'],
  };
}

export function savePublicSupportMessage(params: {
  name: string;
  email: string;
  surface: string;
  role: SupportRoleContext;
  message: string;
}): StoredSupportMessage {
  const record: StoredSupportMessage = {
    id: `SUP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
    name: params.name.trim() || 'Visitor',
    email: params.email.trim(),
    surface: params.surface.trim() || 'Website',
    role: params.role,
    message: params.message.trim().slice(0, 1000),
    submittedAt: new Date().toLocaleString(),
  };

  try {
    const raw = localStorage.getItem(SUPPORT_STORAGE_KEY);
    const existing: StoredSupportMessage[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(SUPPORT_STORAGE_KEY, JSON.stringify([record, ...existing].slice(0, 30)));
  } catch {
    // Safe fallback if browser storage is restricted
  }

  return record;
}

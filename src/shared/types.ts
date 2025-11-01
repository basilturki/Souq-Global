import z from "zod";

export const BusinessSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  country: z.string(),
  city: z.string().nullable(),
  industry: z.string().nullable(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  logo_url: z.string().nullable(),
  is_verified: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ProductSchema = z.object({
  id: z.number(),
  business_id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  category: z.string().nullable(),
  price: z.number().nullable(),
  currency: z.string(),
  minimum_order_quantity: z.number(),
  availability_status: z.string(),
  image_url: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const BuyerInquirySchema = z.object({
  id: z.number(),
  buyer_user_id: z.string(),
  business_id: z.number(),
  product_id: z.number().nullable(),
  message: z.string(),
  contact_email: z.string().nullable(),
  contact_phone: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateBusinessSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  description: z.string().optional(),
  city: z.string().optional(),
  industry: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
});

export const CreateProductSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  category: z.string().optional(),
  price: z.number().positive().optional(),
  currency: z.string().default("SAR"),
  minimum_order_quantity: z.number().positive().default(1),
  image_url: z.string().url().optional().or(z.literal("")),
});

export const CreateInquirySchema = z.object({
  business_id: z.number(),
  product_id: z.number().optional(),
  message: z.string().min(1, "Message is required"),
  contact_email: z.string().email().optional().or(z.literal("")),
  contact_phone: z.string().optional(),
});

export type Business = z.infer<typeof BusinessSchema>;
export type Product = z.infer<typeof ProductSchema>;
export type BuyerInquiry = z.infer<typeof BuyerInquirySchema>;
export type CreateBusiness = z.infer<typeof CreateBusinessSchema>;
export type CreateProduct = z.infer<typeof CreateProductSchema>;
export type CreateInquiry = z.infer<typeof CreateInquirySchema>;

// Export Assistant Types
export const ExportDocumentSchema = z.object({
  id: z.number(),
  business_id: z.number(),
  document_type: z.string(),
  document_data: z.string().nullable(),
  status: z.string(),
  shipment_id: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ShipmentSchema = z.object({
  id: z.number(),
  business_id: z.number(),
  buyer_inquiry_id: z.number().nullable(),
  destination_country: z.string(),
  destination_address: z.string().nullable(),
  shipping_method: z.string().nullable(),
  logistics_partner: z.string().nullable(),
  tracking_number: z.string().nullable(),
  estimated_delivery_date: z.string().nullable(),
  actual_delivery_date: z.string().nullable(),
  status: z.string(),
  total_value: z.number().nullable(),
  currency: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Training Types
export const TrainingModuleSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  category: z.string().nullable(),
  content: z.string().nullable(),
  difficulty_level: z.string(),
  estimated_duration: z.number(),
  is_published: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const UserTrainingProgressSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  training_module_id: z.number(),
  progress_percentage: z.number(),
  is_completed: z.boolean(),
  last_accessed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Finance Types
export const FinanceApplicationSchema = z.object({
  id: z.number(),
  business_id: z.number(),
  application_type: z.string(),
  partner_bank: z.string().nullable(),
  application_data: z.string().nullable(),
  status: z.string(),
  approved_amount: z.number().nullable(),
  currency: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

// AI Consultation Types
export const AiConsultationSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  business_id: z.number().nullable(),
  consultation_type: z.string().nullable(),
  query: z.string(),
  ai_response: z.string().nullable(),
  is_resolved: z.boolean(),
  satisfaction_rating: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type ExportDocument = z.infer<typeof ExportDocumentSchema>;
export type Shipment = z.infer<typeof ShipmentSchema>;
export type TrainingModule = z.infer<typeof TrainingModuleSchema>;
export type UserTrainingProgress = z.infer<typeof UserTrainingProgressSchema>;
export type FinanceApplication = z.infer<typeof FinanceApplicationSchema>;
export type AiConsultation = z.infer<typeof AiConsultationSchema>;

// Admin and role-based types
export const AdminUserSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  role: z.string(),
  permissions: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Investor types
export const InvestorSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  name: z.string(),
  company_name: z.string().nullable(),
  investment_focus: z.string().nullable(),
  minimum_investment_amount: z.number().nullable(),
  maximum_investment_amount: z.number().nullable(),
  currency: z.string(),
  preferred_regions: z.string().nullable(),
  contact_email: z.string().email(),
  phone: z.string().nullable(),
  website: z.string().nullable(),
  linkedin_url: z.string().nullable(),
  bio: z.string().nullable(),
  is_verified: z.boolean(),
  total_investments_made: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const InvestmentOpportunitySchema = z.object({
  id: z.number(),
  business_id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  investment_type: z.string(),
  funding_goal: z.number(),
  minimum_investment: z.number().nullable(),
  currency: z.string(),
  expected_roi: z.number().nullable(),
  investment_term_months: z.number().nullable(),
  use_of_funds: z.string().nullable(),
  business_plan_url: z.string().nullable(),
  financial_documents_url: z.string().nullable(),
  status: z.string(),
  current_funding: z.number(),
  investor_count: z.number(),
  deadline_date: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const InvestmentSchema = z.object({
  id: z.number(),
  investor_id: z.number(),
  opportunity_id: z.number(),
  amount: z.number(),
  currency: z.string(),
  investment_date: z.string().nullable(),
  status: z.string(),
  contract_url: z.string().nullable(),
  notes: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ProductCategorySchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string().nullable(),
  parent_category_id: z.number().nullable(),
  icon_name: z.string().nullable(),
  is_active: z.boolean(),
  sort_order: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

// Create schemas for new features
export const CreateInvestorSchema = z.object({
  name: z.string().min(1, "Name is required"),
  company_name: z.string().optional(),
  investment_focus: z.string().optional(),
  minimum_investment_amount: z.number().positive().optional(),
  maximum_investment_amount: z.number().positive().optional(),
  currency: z.string().default("SAR"),
  preferred_regions: z.string().optional(),
  contact_email: z.string().email("Valid email required"),
  phone: z.string().optional(),
  website: z.string().url().optional().or(z.literal("")),
  linkedin_url: z.string().url().optional().or(z.literal("")),
  bio: z.string().optional(),
});

export const CreateInvestmentOpportunitySchema = z.object({
  business_id: z.number(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  investment_type: z.string(),
  funding_goal: z.number().positive("Funding goal must be positive"),
  minimum_investment: z.number().positive().optional(),
  currency: z.string().default("SAR"),
  expected_roi: z.number().optional(),
  investment_term_months: z.number().positive().optional(),
  use_of_funds: z.string().optional(),
  deadline_date: z.string().optional(),
});

export type AdminUser = z.infer<typeof AdminUserSchema>;
export type Investor = z.infer<typeof InvestorSchema>;
export type InvestmentOpportunity = z.infer<typeof InvestmentOpportunitySchema>;
export type Investment = z.infer<typeof InvestmentSchema>;
export type ProductCategory = z.infer<typeof ProductCategorySchema>;
export type CreateInvestor = z.infer<typeof CreateInvestorSchema>;
export type CreateInvestmentOpportunity = z.infer<typeof CreateInvestmentOpportunitySchema>;

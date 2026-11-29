import {
  normalizePortfolioContent,
  portfolioContentSchema,
  type PortfolioContent,
} from "../types/portfolio-content"
import seedJson from "./portfolio-content.json"

export const SEED_PORTFOLIO_CONTENT: PortfolioContent =
  normalizePortfolioContent(portfolioContentSchema.parse(seedJson))

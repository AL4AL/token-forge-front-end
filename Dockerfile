FROM node:20-alpine

# App directory setup
WORKDIR /app

# Add non-root user and group
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Install dependencies first for better cache
COPY package.json package-lock.json ./
RUN npm ci

# Copy app source
COPY . .

# Set build ARGs/ENVs
ARG ANALYTICS_BASE_URL
ARG NEXT_PUBLIC_WALLETCONNECT_ID
ENV ANALYTICS_BASE_URL=${ANALYTICS_BASE_URL}
ENV NEXT_PUBLIC_WALLETCONNECT_ID=${NEXT_PUBLIC_WALLETCONNECT_ID}
ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"

# Build the Next.js app
RUN npm run build

# Change ownership only for final files
RUN chown -R nextjs:nodejs /app

USER nextjs

# Expose the default port
EXPOSE 3000

CMD ["npm", "start"]
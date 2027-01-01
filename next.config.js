/** @type {import('next').NextConfig} */
const nextConfig = {
	agentRules: false,
	distDir: process.env.NEXT_DIST_DIR || ".next",
	output: process.env.NEXT_OUTPUT_MODE || undefined,
	productionBrowserSourceMaps: false,
	typescript: {
		ignoreBuildErrors: false,
	},
	images: { unoptimized: true },
	async redirects() {
		return [{
			source: "/services/commercial-sewer-inspection",
			destination: "/services#commercial",
			permanent: true,
		}];
	},
	webpack: (config, { isServer }) => {
		if (!isServer) {
			config.output.filename = "static/chunks/[name]-[contenthash:8].js";
			config.output.chunkFilename = "static/chunks/[contenthash:16].js";
		}
		return config;
	},
};

module.exports = nextConfig;

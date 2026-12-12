import * as React from 'react';
import { ImageResponse } from 'workers-og';
import type { ExecutionContext } from '@cloudflare/workers-types';

const FRAUNCES_URL =
	'https://cdn.jsdelivr.net/fontsource/fonts/fraunces@latest/latin-600-normal.ttf';
const BRICOLAGE_URL =
	'https://cdn.jsdelivr.net/fontsource/fonts/bricolage-grotesque@latest/latin-400-normal.ttf';

export async function handleBlog(
	params: URLSearchParams,
	ctx: ExecutionContext
): Promise<Response> {
	const title = params.get('title') || 'Alex Chiu';
	const description =
		params.get('description') ||
		'Notes on software, learning, and everyday life by Alex Chiu.';

	const [fraunces, bricolage] = await Promise.all([
		fetchFont(FRAUNCES_URL, ctx),
		fetchFont(BRICOLAGE_URL, ctx),
	]);

	return new ImageResponse(<OgBlog title={title} description={description} />, {
		width: 1200,
		height: 630,
		fonts: [
			{
				name: 'Fraunces',
				data: fraunces,
				weight: 600,
				style: 'normal',
			},
			{
				name: 'Bricolage Grotesque',
				data: bricolage,
				weight: 400,
				style: 'normal',
			},
		],
	});
}

function clampText(text: string, maxChars: number): string {
	const clean = text.trim().replace(/\s+/g, ' ');
	if (clean.length <= maxChars) return clean;
	return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

function OgBlog(props: { title: string; description?: string }) {
	const title = clampText(props.title, 110);
	const description = props.description ? clampText(props.description, 190) : '';
	const titleSize = title.length > 55 ? 50 : title.length > 35 ? 58 : 66;
	const ruledLines = Array.from({ length: 14 }, (_, i) => 58 + i * 44);

	return (
		<div
			style={{
				display: 'flex',
				width: '1200px',
				height: '630px',
				backgroundColor: '#f7f4ed',
				position: 'relative',
				fontFamily: 'Bricolage Grotesque',
				color: '#303d36',
			}}
		>
			{/* Ruled notebook paper + ochre margin rule + subtle corner doodles */}
			<svg
				width="1200"
				height="630"
				viewBox="0 0 1200 630"
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
				}}
			>
				{ruledLines.map((y) => (
					<line
						key={y}
						x1="0"
						y1={y}
						x2="1200"
						y2={y}
						stroke="#e5dfd2"
						strokeWidth="1.5"
					/>
				))}
				<line
					x1="92"
					y1="0"
					x2="92"
					y2="630"
					stroke="#d9c59d"
					strokeWidth="2"
					opacity="0.85"
				/>
				{/* Hand-drawn ochre corner sparkles */}
				<g
					stroke="#856230"
					strokeWidth="2.4"
					strokeLinecap="round"
					fill="none"
					opacity="0.32"
				>
					<path d="M1085 78l4 18M1076 87l18-3M1080 80l12 13M1092 80l-12 13" />
					<path d="M1130 122l2.5 11M1125 128l11-2" />
					<path d="M1042 114c10-6 22-4 28 4" />
				</g>
			</svg>

			{/* Main journal layout */}
			<div
				style={{
					display: 'flex',
					flexDirection: 'column',
					justifyContent: 'space-between',
					width: '100%',
					height: '100%',
					padding: '56px 84px 48px 128px',
					position: 'relative',
				}}
			>
				{/* Title & description */}
				<div
					style={{
						display: 'flex',
						flexDirection: 'column',
						justifyContent: 'center',
						flexGrow: 1,
						paddingBottom: '12px',
					}}
				>
					<div
						style={{
							display: 'flex',
							fontFamily: 'Fraunces',
							fontWeight: 600,
							fontSize: titleSize,
							lineHeight: 1.12,
							letterSpacing: '-0.02em',
							color: '#303d36',
							maxWidth: '960px',
						}}
					>
						{title}
					</div>
					{description && (
						<div
							style={{
								display: 'flex',
								fontFamily: 'Bricolage Grotesque',
								fontSize: 28,
								lineHeight: 1.45,
								color: '#646b60',
								marginTop: '24px',
								maxWidth: '880px',
							}}
						>
							{description}
						</div>
					)}
				</div>

				{/* Bottom footer: chiubaca.com wordmark + swash */}
				<div
					style={{
						display: 'flex',
						alignItems: 'flex-end',
						width: '100%',
						paddingTop: '18px',
						borderTop: '1.5px solid #e0dacb',
					}}
				>
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
						}}
					>
						<div
							style={{
								display: 'flex',
								alignItems: 'baseline',
								fontFamily: 'Fraunces',
								fontWeight: 600,
								fontSize: 38,
								letterSpacing: '-0.02em',
								lineHeight: 1,
								color: '#303d36',
							}}
						>
							<span>chiubaca</span>
							<span style={{ color: '#856230' }}>.</span>
							<span>com</span>
						</div>
						<svg
							width="224"
							height="14"
							viewBox="0 0 224 14"
							style={{ marginTop: '3px' }}
						>
							<path
								d="M2 9c42-4 94-5.5 146-3.5 28 1 52 3 72 5"
								fill="none"
								stroke="#856230"
								strokeWidth="2.8"
								strokeLinecap="round"
							/>
						</svg>
					</div>
				</div>
			</div>
		</div>
	);
}

async function fetchFont(url: string, ctx: ExecutionContext) {
	const cache = await caches.open('fonts');
	const cached = await cache.match(url);
	if (cached) {
		console.log('font cache hit');
		return cached.arrayBuffer();
	}
	console.log('font cache miss');
	const response = await fetch(url);
	ctx.waitUntil(cache.put(url, response.clone()));

	return response.arrayBuffer();
}

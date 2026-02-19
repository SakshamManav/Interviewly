import React from "react";

export default function Footer() {
	return (
		<footer className="bg-[#452829] w-full py-6 mt-12 bg-[#452829]/80 backdrop-blur-md border-t border-white/20 flex flex-col items-center">
			<div className="text-amber-200 text-center text-sm">
				&copy; {new Date().getFullYear()} Real-Time Interview Platform. All rights reserved.
			</div>
			<div className="mt-2 text-amber-100 text-xs opacity-70">
				Built with <span className="text-amber-300">React</span> &amp; Tailwind CSS
			</div>
		</footer>
	);
}

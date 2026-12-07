interface SkeletonProps {
	className?: string;
}

/** Базовый плейсхолдер загрузки. Для скринридеров скрыт. */
export default function Skeleton({ className = "" }: SkeletonProps) {
	return (
		<div
			className={`animate-pulse rounded-lg bg-gray-200 ${className}`}
			aria-hidden="true"
		/>
	);
}

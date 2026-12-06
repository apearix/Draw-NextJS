import Image from "next/image";

export default function ApearixWhite() {
    return (
        <div className="inline-flex items-center gap-2">
            <div className="inline-flex items-center gap-2">
                <Image src="/draw.png" alt="Apearix Draw Logo" width={30} height={30} />
                <span className="text-xl font-medium leading-0  text-white -ml-0.5">
                    Draw
                </span>
            </div>
        </div>
    );
}
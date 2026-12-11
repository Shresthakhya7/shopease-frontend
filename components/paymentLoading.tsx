
import { LoaderCircle } from "lucide-react";

export default function PaymentLoading() {
    return (
        <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">

            <div className="bg-white rounded-2xl shadow-sm border p-10 text-center max-w-md w-full">

                <LoaderCircle
                    size={55}
                    className="mx-auto text-green-600 animate-spin"
                />

                <h1 className="text-xl font-bold mt-6">
                    Verifying Your Payment
                </h1>

                <p className="text-gray-500 mt-3 text-sm">
                    Please wait while we verify your transaction
                    with eSewa. Do not close this page.
                </p>

            </div>

        </main>
    );
}

import Image from 'next/image';

export default function Home() {
  const isCorrectNetwork = false;
  return (
    <div className={'text-sm p-2'}>
      <header className={'flex flex-row justify-between items-center h-16'}>
        <div className={'flex-1'}>
          <Image
            className={'h-12 w-auto'}
            src={'/intraverse_marchio.png'}
            alt={'logo'}
            width={150}
            height={150}
          />
        </div>
        <h1 className={'flex-1 text-center font-bold hidden sm:inline-block'}>NFT Hub</h1>
        <div className={'flex-1 flex justify-end'}>
          <button className={'btn btn-secondary rounded-sm btn-sm'}>Connect wallet</button>
        </div>
      </header>

      {!isCorrectNetwork ? (
        <div className={'card shadow-sm bg-error-content'}>
          <div className="card-body p-3">
            <p>You are connected to the wrong network. Please switch to Taiko Hekla.</p>
            <button
              className="mt-2 bg-red-700 text-white px-4 py-2 rounded-lg"
            >
              Switch Network
            </button>
          </div>
        </div>
      ) : ''}
      <hr className={'text-gray-600 my-5 mx-3'}/>
      <main className={'mt-2'}>
        <div className="flex flex-row flex-nowrap justify-between mt-4 mx-2 items-center">
          <div>
            <h2 className="text-lg font-bold">Top Collection</h2>
            <div className="text-xs text-base-content/60">Mint & manage tokens on this page</div>
          </div>

          <div className="flex items-center gap-3">
            {/* Inventory widget bar */}
            <div className="hidden sm:flex items-center gap-3 text-xs text-base-content/70 mr-4">
              <div>Total owned: <span className="font-semibold ml-1">5</span></div>
              <div>Upgradable: <span className="font-semibold ml-1">2</span></div>
            </div>

            <button className="btn btn-primary rounded-sm">
              Mint
            </button>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-4 mt-6 px-2">
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="card w-64 bg-base-100 shadow-sm shadow-gray-700">
              <div className="px-4 pt-4">
                <div className="w-full h-48 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">NFT #{index + 1}</span>
                </div>
              </div>
              <div className="card-body p-4">
                <h3 className="card-title">
                  NFT, Rarity level: {index + 1}
                </h3>
                <p className="text-sm text-base-content/70">
                  {index === 11 ? (
                    <>Ultimate level of rarity 🔥</>
                  ) : (
                    <>This is a level {index+1} rarity that you can upgrade to next level if you have two of them.</>
                  )}

                </p>
                <div className="flex justify-between items-center mt-2">
                  <div className="text-sm">
                    <span className="text-base-content/60">Balance:</span>
                    <span className="font-bold ml-1">0</span>
                  </div>
                </div>
                <button className={'btn btn-primary rounded-sm'}>Upgrade</button>
              </div>
            </div>
          ))}
        </div>
      </main>
      <hr className={'text-gray-600 my-5 mx-3'}/>
      <footer>
      </footer>
      <footer className="mt-8 py-4 border-t border-gray-600 text-center text-xs text-gray-500">
        <a
          href="/analytics"
          className="link link-primary hover:underline font-medium"
        >
          View Analytics →
        </a>
        <p className="mt-2">© {new Date().getFullYear()} Intraverse NFT Hub</p>
      </footer>

    </div>
  );
}

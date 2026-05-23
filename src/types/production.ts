export interface ProductionData {
  id: string;
  date: string;
  timestamp: string;
  plant_off?: boolean; // Track when plant is off and data is copied

  // New Fermenter Fields (before position levels)
  newFermenterFields: {
    pf1: string;
    pf2: string;
    pf3: string;
    f1: string;
    f2: string;
    f3: string;
    f4: string;
    f5: string;
    f6: string;
  };

  // Position Levels (F-6 field included, CV and PF fields removed from UI)
  positionLevels: {
    cv1: number; // Hidden in UI
    cv2: number; // Hidden in UI
    cv3: number; // Hidden in UI
    pf1: number; // Hidden in UI
    pf2: number; // Hidden in UI
    pf3: number; // Hidden in UI
    f1: number;
    f2: number;
    f3: number;
    f4: number;
    f5: number;
    f6: number;
    wht: number;
  };

  // Molasses Tanks
  molassesTanks: {
    storageTask1: number;
    storageTask2: number;
    dayTank: number;
    receivingTank: number;
  };

  // Wash and Brix Values
  washAndBrix: {
    spentWashBrixFromPlant: number;
    concSpWashBrix: number;
    fromSwstToEvapnFeed: number;
    feedRate: number;
  };

  // WTP Details combined with Totalisers (Combined fields)
  wtpAndTotalisers: {
    rawWaterTank: number; // Combined Raw Water Tank-1&2
    dmWaterTank: number; // Combined DM Water Tank-1&2
    filterWater: number;
    softWater: number;
    cLye: number;
    cartridge: number; // New Cartridge field
    evapFeedTotaliser: number;
    pctpInletTotaliser: number;
    wtpRawWaterTotaliser: number;
  };

  // Fermenter Readings
  fermenterReadings: {
    f1: number;
    f2: number;
    f3: number;
    f4: number;
    f5: number;
    f6: number;
    pf1And2: number;
    pf3: number;
  };

  // Wash Feed Tracking (Combined field for Sp.Wash Out to Lagoon)
  washFeedTracking: {
    rsFeedTankDip: number;
    washFeedAsPerPlc: number;
    fermWashNearPhe: number;
    spWashOutToLagoonNearPhe: number; // Combined field: Sp.Wash Out to Lagoon near PHE
    cswToBoiler: number;
  };

  // Molasses Batch Readings
  molassesBatchReadings: {
    batchTotalInDips: number;
    totaliserTotalInTons: number;
  };

  // Production Summary
  productionSummary: {
    ena: { ytdProd: number; stock: number; monthProdn: number; sales: number };
    cEth: { ytdProd: number; stock: number; monthProdn: number; sales: number };
    is: { ytdProd: number; stock: number; monthProdn: number; sales: number };
    sEth: { ytdProd: number; stock: number; monthProdn: number; sales: number };
    bEth: { ytdProd: number; stock: number; monthProdn: number; sales: number };
  };

  // Lagoon & Slop Data
  lagoonAndSlop: {
    lagoonLevelAt5am: number;
    slopReading: number;
    returnReading: number;
  };

  // Production Details (Updated with ETH dropdown and value)
  productionDetails: {
    ena: number;
    is: number;
    ethType: "C-ETH" | "S-ETH" | "B-ETH"; // New dropdown field
    ethValue: number; // New value field for selected ETH type
    bhMol: number;
    chMol: number;
    syMol: number;
    alcohol: number;
    yield: number; // Auto-calculated: (ENA + IS + ETH) ÷ BH MOL
    washDist: number; // Auto-calculated: ((ENA + IS + ETH) ÷ ALCOHOL) × 100
    fe: number;
    de: number;
    trsPercent: number;
    fsPercent: number;
  };

  // Sugar Factory (changed to number)
  sugarFactory: {
    onDate: number;
    toDate: number;
    balance: number;
    baseValue: number; // Configurable base value for balance calculation (default 9000)
  };

  // Sales (updated with individual sales fields for each product type)
  sales: {
    enaSales: number;
    cEthSales: number;
    isSales: number;
    sEthSales: number;
    bEthSales: number;
  };

  // Coal Details with auto-fill logic
  coalDetails: {
    ob: number; // Opening Balance (auto-filled from previous day's CB)
    rec: number; // Received (defaults to 0)
    cons: number; // Consumed (defaults to 0)
    cb: number; // Closing Balance (calculated: OB + REC - CONS)
  };

  // Bagasse Details with auto-fill logic
  bagasseDetails: {
    ob: number; // Opening Balance (auto-filled from previous day's CB)
    rec: number; // Received (defaults to 0)
    cons: number; // Consumed (defaults to 0)
    cb: number; // Closing Balance (calculated: OB + REC - CONS)
  };

  // Boiler Details
  boilerDetails: {
    steamGen: number;
    sllopCons: number;
    feedWaterCons: number;
  };

  // Power Details
  powerDetails: {
    powerGen: number;
    fromDistToSugar: number;
    fromSugarToDist: number;
    fromKeb: number;
    inHouseCons: number;
  };

  // B-HY Details with auto-fill logic
  bhyDetails: {
    ob: number; // Opening Balance (auto-filled from previous day's CB)
    rec: number; // Received (defaults to 0)
    cons: number; // Consumed (defaults to 0)
    cb: number; // Closing Balance (calculated: OB + REC - CONS)
  };
}

export interface ProductionSummaryRow {
  name: string;
  ytdProd: number;
  stock: number;
  monthProdn: number;
  sales: number;
}

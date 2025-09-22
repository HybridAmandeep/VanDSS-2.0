// Dummy data for FRA monitoring system
const fraData = {
    // State-wise FRA claims data
    stateData: {
        'madhya-pradesh': {
            name: 'Madhya Pradesh',
            totalClaims: 579411,
            approvedClaims: 224624,
            pendingClaims: 10229,
            rejectedClaims: 322407,
            forestCover: 77414, // sq km
            tribalPopulation: 15316784,
            individualRights: 2890,
            communityRights: 354,
            revenue: 4250000, // in rupees
            conservationProjects: 45,
            disputes: 23,
            coordinates: [23.2599, 77.4126]
        },
        'tripura': {
            name: 'Tripura',
            totalClaims: 1876,
            approvedClaims: 1234,
            pendingClaims: 456,
            rejectedClaims: 186,
            forestCover: 8073, // sq km
            tribalPopulation: 1166813,
            individualRights: 892,
            communityRights: 124,
            revenue: 1850000,
            conservationProjects: 18,
            disputes: 8,
            coordinates: [23.9408, 91.9882]
        },
        'odisha': {
            name: 'Odisha',
            totalClaims: 3892,
            approvedClaims: 2654,
            pendingClaims: 891,
            rejectedClaims: 347,
            forestCover: 51619, // sq km
            tribalPopulation: 9590756,
            individualRights: 2134,
            communityRights: 298,
            revenue: 3750000,
            conservationProjects: 38,
            disputes: 19,
            coordinates: [20.9517, 85.0985]
        },
        'telangana': {
            name: 'Telangana',
            totalClaims: 2558,
            approvedClaims: 1800,
            pendingClaims: 557,
            rejectedClaims: 201,
            forestCover: 26904, // sq km
            tribalPopulation: 3514570,
            individualRights: 1456,
            communityRights: 187,
            revenue: 2890000,
            conservationProjects: 28,
            disputes: 12,
            coordinates: [18.1124, 79.0193]
        }
    },

    // District-wise detailed data for focus states
    districtData: {
        'madhya-pradesh': [
            {
                name: 'Balaghat',
                claims: { total: 542, approved: 387, pending: 121, rejected: 34 },
                forestCover: 85.2,
                tribalPop: 234567,
                coordinates: [21.8047, 80.1936]
            },
            {
                name: 'Mandla',
                claims: { total: 678, approved: 456, pending: 167, rejected: 55 },
                forestCover: 78.9,
                tribalPop: 345678,
                coordinates: [22.5974, 80.3711]
            },
            {
                name: 'Dindori',
                claims: { total: 432, approved: 298, pending: 98, rejected: 36 },
                forestCover: 82.4,
                tribalPop: 189345,
                coordinates: [22.9394, 81.0847]
            },
            {
                name: 'Betul',
                claims: { total: 389, approved: 267, pending: 89, rejected: 33 },
                forestCover: 76.3,
                tribalPop: 156789,
                coordinates: [21.9081, 77.9020]
            }
        ],
        'tripura': [
            {
                name: 'West Tripura',
                claims: { total: 567, approved: 389, pending: 134, rejected: 44 },
                forestCover: 67.8,
                tribalPop: 445623,
                coordinates: [23.8315, 91.2868]
            },
            {
                name: 'North Tripura',
                claims: { total: 423, approved: 287, pending: 102, rejected: 34 },
                forestCover: 73.5,
                tribalPop: 234567,
                coordinates: [24.1745, 92.1548]
            },
            {
                name: 'South Tripura',
                claims: { total: 356, approved: 234, pending: 89, rejected: 33 },
                forestCover: 71.2,
                tribalPop: 298745,
                coordinates: [23.1637, 91.4320]
            }
        ],
        'odisha': [
            {
                name: 'Mayurbhanj',
                claims: { total: 789, approved: 543, pending: 178, rejected: 68 },
                forestCover: 72.4,
                tribalPop: 567890,
                coordinates: [21.9287, 86.7296]
            },
            {
                name: 'Sundargarh',
                claims: { total: 623, approved: 423, pending: 156, rejected: 44 },
                forestCover: 68.9,
                tribalPop: 445678,
                coordinates: [22.1221, 84.0146]
            },
            {
                name: 'Koraput',
                claims: { total: 456, approved: 312, pending: 109, rejected: 35 },
                forestCover: 74.6,
                tribalPop: 378923,
                coordinates: [18.8080, 82.7113]
            }
        ],
        'telangana': [
            {
                name: 'Adilabad',
                claims: { total: 567, approved: 398, pending: 123, rejected: 46 },
                forestCover: 69.3,
                tribalPop: 234567,
                coordinates: [19.6669, 78.5316]
            },
            {
                name: 'Khammam',
                claims: { total: 434, approved: 298, pending: 106, rejected: 30 },
                forestCover: 65.7,
                tribalPop: 189456,
                coordinates: [17.2473, 80.1514]
            },
            {
                name: 'Warangal',
                claims: { total: 345, approved: 234, pending: 89, rejected: 22 },
                forestCover: 58.4,
                tribalPop: 156789,
                coordinates: [17.9784, 79.6008]
            }
        ]
    },

    // Time series data for trends
    timeSeriesData: {
        months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        approvedClaims: [234, 267, 298, 323, 356, 389, 423, 456, 478, 501, 523, 546],
        rejectedClaims: [45, 52, 48, 56, 62, 58, 64, 69, 71, 73, 75, 78],
        pendingClaims: [567, 534, 512, 489, 467, 445, 423, 398, 376, 354, 332, 310]
    },

    // Conservation projects data
    conservationProjects: [
        {
            id: 1,
            name: 'Kanha Tiger Reserve Restoration',
            state: 'madhya-pradesh',
            status: 'active',
            budget: 2500000,
            area: 940, // sq km
            coordinates: [22.3344, 80.6119],
            startDate: '2023-01-15',
            expectedCompletion: '2025-12-31'
        },
        {
            id: 2,
            name: 'Clouded Leopard Project',
            state: 'tripura',
            status: 'active',
            budget: 850000,
            area: 185,
            coordinates: [24.0735, 92.2396],
            startDate: '2023-03-01',
            expectedCompletion: '2024-08-30'
        },
        {
            id: 3,
            name: 'Simlipal Biosphere Reserve',
            state: 'odisha',
            status: 'completed',
            budget: 1750000,
            area: 2750,
            coordinates: [21.6681, 86.5322],
            startDate: '2022-06-01',
            expectedCompletion: '2024-05-31'
        },
        {
            id: 4,
            name: 'Kawal Wildlife Sanctuary',
            state: 'telangana',
            status: 'active',
            budget: 1200000,
            area: 893,
            coordinates: [19.0591, 79.2238],
            startDate: '2023-08-15',
            expectedCompletion: '2025-07-31'
        }
    ],

    // Search suggestions
    searchSuggestions: [
        'Balaghat District',
        'Mandla Forest Division',
        'West Tripura',
        'Mayurbhanj District',
        'Adilabad Collectorate',
        'Kanha Tiger Reserve',
        'Simlipal National Park',
        'Kawal Wildlife Sanctuary',
        'Individual Forest Rights',
        'Community Forest Rights',
        'Gram Sabha',
        'Forest Rights Committee',
        'Tribal Development',
        'Joint Forest Management'
    ]
};

// Indian states GeoJSON boundaries (simplified for demo)
const indiaStates = {
    "type": "FeatureCollection",
    "features": [
        {
            "type": "Feature",
            "properties": {
                "name": "Madhya Pradesh",
                "id": "madhya-pradesh",
                "capital": "Bhopal"
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[77.0, 21.0], [82.0, 21.0], [82.0, 26.0], [77.0, 26.0], [77.0, 21.0]]]
            }
        },
        {
            "type": "Feature",
            "properties": {
                "name": "Tripura",
                "id": "tripura",
                "capital": "Agartala"
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[91.0, 23.0], [93.0, 23.0], [93.0, 25.0], [91.0, 25.0], [91.0, 23.0]]]
            }
        },
        {
            "type": "Feature",
            "properties": {
                "name": "Odisha",
                "id": "odisha",
                "capital": "Bhubaneswar"
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[81.0, 17.0], [87.0, 17.0], [87.0, 23.0], [81.0, 23.0], [81.0, 17.0]]]
            }
        },
        {
            "type": "Feature",
            "properties": {
                "name": "Telangana",
                "id": "telangana",
                "capital": "Hyderabad"
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[77.0, 16.0], [81.0, 16.0], [81.0, 20.0], [77.0, 20.0], [77.0, 16.0]]]
            }
        }
    ]
};

// Export data for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { fraData, indiaStates };
}
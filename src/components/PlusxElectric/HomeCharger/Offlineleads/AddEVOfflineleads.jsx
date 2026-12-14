import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './AddOfflineleads.module.css';
import { postRequestWithToken, postRequestWithTokenAndFile } from '../../../../api/Requests';
import { toast, ToastContainer } from 'react-toastify';
import { getCountries, getCountryCallingCode } from "libphonenumber-js";
import { State, City } from 'country-state-city';
import { MdOutlineCloudUpload } from "react-icons/md";
import { AiOutlineClose } from 'react-icons/ai';
import 'react-toastify/dist/ReactToastify.css';
import CustomDropdown from '../../../SharedComponent/UI/CustomDropdown/CustomDropdown';

// =====================================================
// CONSTANTS
// =====================================================

const ALLOWED_PROOF_TYPES = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png'
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const reasonForNonConversionOptions = [
    { value: 'price_concern', label: 'Price Concern' },
    { value: 'service_not_available', label: 'Service Not Available' },
    { value: 'customer_not_interested', label: 'Customer Not Interested' },
    { value: 'customer_unreachable', label: 'Customer Unreachable' },
    { value: 'customer_will_book_later', label: 'Customer Will Book Later' },
    { value: 'b2b_leads', label: 'B2B Leads' },
    { value: 'other', label: 'Other' },
];

export const reasonForNonConversionFilterOptions = [
    { value: '', label: 'Select Reason' },
    ...reasonForNonConversionOptions,
];

export const findReasonForNonConversionOption = (value) =>
    reasonForNonConversionOptions.find(
        (option) => option.value === value
    ) || null;

export const getReasonForNonConversionLabel = (value) => {
    if (!value) return '';

    return findReasonForNonConversionOption(value)?.label
        || String(value);
};

const leadStatusOptions = [
    { value: 'NC', label: 'Not Converted' }
];

const bookingStatusOptions = [
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'NC', label: 'Not Converted' }
];

const batteryLevelOptions = [
    { value: '0', label: '0%' },
    { value: '1', label: 'More than 5%' }
];

const jumpStartOptions = [
    { value: '1', label: 'Yes' },
    { value: '0', label: 'No' }
];

const paymentModeOptions = [
    { value: 'cash', label: 'Cash' },
    { value: 'online', label: 'Online' }
];

// =====================================================
// HELPERS
// =====================================================

const isValidLocationUrl = (value) => {
    try {
        const url = new URL(value.trim());

        return (
            url.protocol === 'http:' ||
            url.protocol === 'https:'
        );
    } catch {
        return false;
    }
};

const isValidEmail = (value) =>
    EMAIL_REGEX.test(String(value || '').trim());

const getLocalFileErrors = (files) =>
    files.some((file) => !ALLOWED_PROOF_TYPES.includes(file.type));

// =====================================================
// COMPONENT
// =====================================================

const AddEVOfflineleads = () => {

    const location = useLocation();
    const navigate = useNavigate();

    const status = new URLSearchParams(location.search).get('status');

    const isBookingCompleted = status === '1';

    const userDetails = JSON.parse(
        sessionStorage.getItem('userDetails') || 'null'
    );

    // =====================================================
    // COMMON STATES
    // =====================================================

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const clearError = (field) => {
        setErrors((prev) => ({
            ...prev,
            [field]: ''
        }));
    };

    // =====================================================
    // RIDER LOOKUP
    // =====================================================

    const [riderLookupLoading, setRiderLookupLoading] = useState(false);
    const [riderLookupMessage, setRiderLookupMessage] = useState('');
    const [lookupTrigger, setLookupTrigger] = useState('');

    const lastLookupRef = useRef('');
    const lookupRequestRef = useRef(0);

    // =====================================================
    // CUSTOMER DETAILS
    // =====================================================

    const [customerName, setCustomerName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [emailId, setEmailId] = useState('');

    const [countryCode, setCountryCode] = useState('+91');

    const [state, setState] = useState(null);
    const [city, setCity] = useState(null);

    const [bookingDate, setBookingDate] = useState('');
    const [locationLink, setLocationLink] = useState('');
    const [address, setAddress] = useState('');
    const [price, setPrice] = useState('');

    // =====================================================
    // CHARGING PACKAGE DETAILS
    // =====================================================

    const [packageList, setPackageList] = useState([]);
    const [packageOptions, setPackageOptions] = useState([]);
    const [packageLoading, setPackageLoading] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState(null);

    // =====================================================
    // COUNTRY CODE OPTIONS
    // =====================================================

    const countryCodeOptions = useMemo(() => {

        const displayNames = new Intl.DisplayNames(
            ['en'],
            { type: 'region' }
        );

        return getCountries()
            .map((country) => {

                let countryName = country;

                try {
                    countryName =
                        displayNames.of(country) || country;
                } catch {
                    countryName = country;
                }

                try {
                    const callingCode =
                        `+${getCountryCallingCode(country)}`;

                    return {
                        value: callingCode,
                        label: `${countryName} (${callingCode})`,
                        countryName,
                        country
                    };
                } catch {
                    return null;
                }
            })
            .filter(Boolean)
            .sort((a, b) =>
                a.countryName.localeCompare(b.countryName)
            );

    }, []);

    const selectedCountryCode =
        countryCodeOptions.find(
            (option) => option.value === countryCode
        ) || null;

    const handleCountryCodeChange = (selectedOption) => {

        setCountryCode(selectedOption?.value || '');

        clearError('countryCode');

        // Allow lookup with the newly selected country code.
        lastLookupRef.current = '';

        if (phoneNumber.length === 10) {
            setLookupTrigger('mobile');
        }
    };

    // =====================================================
    // STATE OPTIONS
    // =====================================================

    const stateOptions = useMemo(() => {

        return State.getStatesOfCountry('IN')
            .map((item) => ({
                value: item.name,
                label: item.name,
                isoCode: item.isoCode
            }))
            .sort((a, b) =>
                a.label.localeCompare(b.label)
            );

    }, []);

    // =====================================================
    // CITY OPTIONS
    // =====================================================

    const cityOptions = useMemo(() => {

        if (!state?.isoCode) return [];

        return City.getCitiesOfState(
            'IN',
            state.isoCode
        )
            .map((item) => ({
                value: item.name,
                label: item.name
            }))
            .sort((a, b) =>
                a.label.localeCompare(b.label)
            );

    }, [state]);

    const handleStateChange = (selectedOption) => {

        setState(selectedOption || null);
        setCity(null);

        setErrors((prev) => ({
            ...prev,
            state: '',
            city: ''
        }));
    };

    const handleCityChange = (selectedOption) => {

        setCity(selectedOption || null);

        clearError('city');
    };

    // =====================================================
    // VEHICLE DETAILS
    // =====================================================

    const [vehicleList, setVehicleList] = useState([]);
    const [vehicleListLoading, setVehicleListLoading] = useState(false);

    const [vehicleMake, setVehicleMake] = useState(null);
    const [vehicleModel, setVehicleModel] = useState(null);

    const [batteryLevel, setBatteryLevel] = useState(null);
    const [jumpStartRequired, setJumpStartRequired] = useState(null);

    // =====================================================
    // PAYMENT DETAILS
    // =====================================================

    const [paymentMode, setPaymentMode] = useState(null);

    const [paymentProof, setPaymentProof] = useState([]);
    const [serviceTnC, setServiceTnC] = useState([]);

    // =====================================================
    // FILE HANDLERS
    // =====================================================

    const handleGalleryChange = (event) => {

        const selectedFiles = Array.from(
            event.target.files || []
        );

        if (getLocalFileErrors(selectedFiles)) {
            toast.error(
                'Please upload only PDF, JPG, JPEG or PNG files.'
            );

            event.target.value = '';
            return;
        }

        setPaymentProof((prev) => [
            ...prev,
            ...selectedFiles
        ]);

        clearError('paymentProof');

        event.target.value = '';
    };

    const handleRemoveGalleryImage = (index) => {

        setPaymentProof((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    const handleGalleryChange2 = (event) => {

        const selectedFiles = Array.from(
            event.target.files || []
        );

        if (getLocalFileErrors(selectedFiles)) {
            toast.error(
                'Please upload only PDF, JPG, JPEG or PNG files.'
            );

            event.target.value = '';
            return;
        }

        setServiceTnC((prev) => [
            ...prev,
            ...selectedFiles
        ]);

        clearError('serviceTnC');

        event.target.value = '';
    };

    const handleRemoveGalleryImage2 = (index) => {

        setServiceTnC((prev) =>
            prev.filter((_, i) => i !== index)
        );
    };

    // =====================================================
    // BOOKING DETAILS
    // =====================================================

    const defaultIncompleteBookingStatus = leadStatusOptions[0];

    const [leadStatus, setLeadStatus] = useState(
        !isBookingCompleted
            ? defaultIncompleteBookingStatus
            : null
    );

    const [bookingStatus, setBookingStatus] = useState(
        !isBookingCompleted
            ? defaultIncompleteBookingStatus
            : null
    );

    const [bookingCompletedDate, setBookingCompletedDate] = useState('');

    const [bookingCompletedBy, setBookingCompletedBy] = useState('');

    const [bookingVan, setBookingVan] = useState('');

    const [driverOptions, setDriverOptions] = useState([]);
    const [VanOptions, setVanOptions] = useState([]);

    const [driverListLoading, setDriverListLoading] = useState(false);
    const [vanListLoading, setVanListLoading] = useState(false);

    const [reasonForNonConversion, setReasonForNonConversion] = useState(null);
    const [leadRemarks, setLeadRemarks] = useState('');

    const [cancellationRemarks, setCancellationRemarks] = useState('');

    // =====================================================
    // CONDITIONAL FIELDS
    // =====================================================

    const showVanField =
        isBookingCompleted ||
        bookingStatus?.value === 'completed';

    const showServiceTnC =
        !isBookingCompleted
            ? bookingStatus?.value === 'completed'
            : bookingStatus?.value !== 'cancelled';

    const showPaymentSection =
        bookingStatus?.value !== 'cancelled';

    const showCancellationRemarks =
        bookingStatus?.value === 'cancelled';

    const showBookingCompletedDate =
        bookingStatus?.value === 'completed';

    // =====================================================
    // BOOKING STATUS CHANGE
    // =====================================================

    const handleBookingStatusChange = (selectedOption) => {

        setBookingStatus(selectedOption || null);

        clearError('bookingStatus');

        if (selectedOption?.value !== 'completed') {
            setBookingCompletedDate('');
            clearError('bookingCompletedDate');
        }

        if (selectedOption?.value !== 'cancelled') {
            setCancellationRemarks('');
            clearError('cancellationRemarks');
        }

        if (selectedOption?.value === 'cancelled') {

            setBookingCompletedBy('');
            setPaymentMode(null);
            setPaymentProof([]);
            setServiceTnC([]);

            setErrors((prev) => ({
                ...prev,
                bookingCompletedBy: '',
                paymentMode: '',
                paymentProof: '',
                serviceTnC: '',
                bookingCompletedDate: ''
            }));
        }

        if (
            !(
                isBookingCompleted ||
                selectedOption?.value === 'completed'
            )
        ) {
            setBookingVan('');
            clearError('bookingVan');
        }

        if (selectedOption?.value !== 'NC') {
            setReasonForNonConversion(null);
            setLeadRemarks('');

            setErrors((prev) => ({
                ...prev,
                reasonForNonConversion: '',
                leadRemarks: ''
            }));
        }
    };

    // =====================================================
    // RIDER LOOKUP - APPLY DETAILS
    // =====================================================

    const applyRiderDetails = (rider) => {

        if (!rider) return;

        if (rider.customer_name) {
            setCustomerName(rider.customer_name);
        }

        if (rider.mobile_no) {

            const digits = String(rider.mobile_no)
                .replace(/\D/g, '');

            const callingCode = String(
                rider.country_code || countryCode
            ).replace(/\D/g, '');

            const localNumber =
                digits.length > 10 &&
                    digits.startsWith(callingCode)
                    ? digits.slice(callingCode.length)
                    : digits;

            setPhoneNumber(localNumber.slice(-10));
        }

        if (rider.email_id) {
            setEmailId(rider.email_id);
        }

        if (rider.country_code) {

            const normalizedCode =
                String(rider.country_code).startsWith('+')
                    ? rider.country_code
                    : `+${rider.country_code}`;

            const matchedCode = countryCodeOptions.find(
                (option) => option.value === normalizedCode
            );

            if (matchedCode) {
                setCountryCode(matchedCode.value);
            }
        }

        // Autofill Indian state and city when available.
        if (rider.state) {

            const matchedState = stateOptions.find(
                (option) =>
                    option.label.toLowerCase() ===
                    String(rider.state).trim().toLowerCase()
            );

            if (matchedState) {

                setState(matchedState);

                if (rider.city) {

                    const matchedCity = City.getCitiesOfState(
                        'IN',
                        matchedState.isoCode
                    ).find(
                        (item) =>
                            item.name.toLowerCase() ===
                            String(rider.city).trim().toLowerCase()
                    );

                    setCity(
                        matchedCity
                            ? {
                                value: matchedCity.name,
                                label: matchedCity.name
                            }
                            : null
                    );
                }
            }
        }

        setErrors((prev) => ({
            ...prev,
            customerName: '',
            phoneNumber: '',
            emailId: '',
            state: '',
            city: ''
        }));
    };

    // =====================================================
    // RIDER LOOKUP API
    // =====================================================

    useEffect(() => {

        let timer;

        const lookupValue =
            lookupTrigger === 'mobile'
                ? phoneNumber.trim()
                : emailId.trim();

        if (!lookupTrigger || !lookupValue) return;

        if (
            lookupTrigger === 'mobile' &&
            !/^\d{10}$/.test(lookupValue)
        ) {
            setRiderLookupMessage('');
            return;
        }

        if (
            lookupTrigger === 'email' &&
            !isValidEmail(lookupValue)
        ) {
            setRiderLookupMessage('');
            return;
        }

        const lookupKey =
            `${lookupTrigger}:${countryCode}:${lookupValue.toLowerCase()}`;

        if (lastLookupRef.current === lookupKey) return;

        timer = setTimeout(() => {

            lastLookupRef.current = lookupKey;

            const requestId = ++lookupRequestRef.current;

            setRiderLookupLoading(true);

            setRiderLookupMessage(
                'Checking existing rider...'
            );

            const payload = {
                userId: userDetails?.user_id,
                email: userDetails?.email,
                country_code: countryCode
            };

            if (lookupTrigger === 'mobile') {
                payload.mobile_no = lookupValue;
            } else {
                payload.email_id = lookupValue;
            }

            postRequestWithToken(
                'ev-road-assistance-offline-rider-lookup',
                payload,
                (response) => {

                    if (
                        requestId !== lookupRequestRef.current
                    ) return;

                    setRiderLookupLoading(false);

                    if (
                        response?.code === 200 &&
                        Number(response?.found) === 1 &&
                        response?.data
                    ) {

                        applyRiderDetails(response.data);

                        setRiderLookupMessage(
                            'Existing rider found. Details autofilled.'
                        );

                    } else if (
                        response?.code === 200 &&
                        Number(response?.found) === 0
                    ) {

                        setRiderLookupMessage(
                            'No existing rider found. Enter new rider details.'
                        );

                    } else {

                        lastLookupRef.current = '';

                        setRiderLookupMessage(
                            response?.message?.[0] ||
                            response?.message ||
                            'Unable to look up rider details.'
                        );
                    }
                }
            );

        }, 500);

        return () => clearTimeout(timer);

    }, [
        lookupTrigger,
        phoneNumber,
        emailId,
        countryCode,
        countryCodeOptions,
        stateOptions,
        userDetails?.user_id,
        userDetails?.email
    ]);

    // =====================================================
    // NORMALIZE VEHICLE API DATA
    // =====================================================

    const normalizeVehicleData = (responseData) => {

        let rows = responseData;

        if (!Array.isArray(rows)) {

            rows =
                rows?.vehicles ||
                rows?.vehicleList ||
                rows?.vehicle_brand_list ||
                rows?.data ||
                [];
        }

        if (!Array.isArray(rows)) return [];

        const normalized = [];

        rows.forEach((item) => {

            if (!item || typeof item !== 'object') return;

            const make = String(
                item.make ?? item.value ?? ''
            ).trim();

            if (!make) return;

            if (
                item.model != null &&
                !Array.isArray(item.models)
            ) {

                const model = String(item.model).trim();

                if (model) normalized.push({ make, model });

                return;
            }

            if (Array.isArray(item.models)) {

                item.models.forEach((modelItem) => {

                    const model =
                        typeof modelItem === 'string'
                            ? modelItem.trim()
                            : String(
                                modelItem?.model ??
                                modelItem?.label ??
                                modelItem?.value ??
                                ''
                            ).trim();

                    if (model) {
                        normalized.push({ make, model });
                    }
                });

                return;
            }

            normalized.push({ make, model: '' });
        });

        const unique = new Map();

        normalized.forEach(({ make, model }) => {

            const key =
                `${make.toLowerCase()}::${model.toLowerCase()}`;

            if (!unique.has(key)) {
                unique.set(key, { make, model });
            }
        });

        return Array.from(unique.values());
    };

    // =====================================================
    // FETCH VEHICLE LIST
    // =====================================================

    useEffect(() => {

        if (!userDetails?.access_token) return;

        setVehicleListLoading(true);

        postRequestWithToken(
            'vehicle-brand-list',
            {
                email: userDetails?.email,
                userId: userDetails?.user_id
            },
            (response) => {

                if (
                    response?.code === 200 ||
                    response?.status === 1
                ) {

                    const normalizedVehicles =
                        normalizeVehicleData(response?.data ?? []);

                    setVehicleList(normalizedVehicles);

                    if (!normalizedVehicles.length) {
                        toast.error(
                            'No vehicle makes or models were returned by the API.'
                        );
                    }

                } else {

                    toast.error(
                        response?.message?.[0] ||
                        response?.message ||
                        'Unable to fetch vehicle list.'
                    );
                }

                setVehicleListLoading(false);
            }
        );

    }, [userDetails?.access_token]);

    // =====================================================
    // VEHICLE MAKE OPTIONS
    // =====================================================

    const vehicleMakeOptions = useMemo(() => {

        const uniqueMakes = [
            ...new Set(
                vehicleList
                    .map((vehicle) => vehicle.make)
                    .filter(Boolean)
            )
        ];

        return uniqueMakes
            .sort((a, b) => a.localeCompare(b))
            .map((make) => ({
                value: make,
                label: make
            }));

    }, [vehicleList]);

    // =====================================================
    // VEHICLE MODEL OPTIONS
    // =====================================================

    const vehicleModelOptions = useMemo(() => {

        if (!vehicleMake?.value) return [];

        const uniqueModels = [
            ...new Set(
                vehicleList
                    .filter(
                        (vehicle) =>
                            vehicle.make === vehicleMake.value
                    )
                    .map((vehicle) => vehicle.model)
                    .filter(Boolean)
            )
        ];

        return uniqueModels
            .sort((a, b) => a.localeCompare(b))
            .map((model) => ({
                value: model,
                label: model
            }));

    }, [vehicleList, vehicleMake]);

    const handleVehicleMakeChange = (selectedOption) => {

        setVehicleMake(selectedOption || null);
        setVehicleModel(null);

        setErrors((prev) => ({
            ...prev,
            vehicleMake: '',
            vehicleModel: ''
        }));
    };

    const handleVehicleModelChange = (selectedOption) => {

        setVehicleModel(selectedOption || null);

        clearError('vehicleModel');
    };

    // =====================================================
    // FETCH DRIVER LIST
    // =====================================================

    useEffect(() => {

        if (!userDetails?.access_token) return;

        setDriverListLoading(true);

        postRequestWithToken(
            'all-rsa-list',
            {
                email: userDetails?.email,
                userId: userDetails?.user_id,
                service_type: 'EV Roadside Assistance'
            },
            (response) => {

                if (
                    response?.code === 200 &&
                    response?.status === 1
                ) {

                    const options = (
                        response?.data || []
                    ).map((driver) => ({
                        value: driver.rsa_name,
                        label: driver.rsa_name,
                        rsa_id: driver.rsa_id
                    }));

                    setDriverOptions(options);

                } else {

                    toast.error(
                        response?.message?.[0] ||
                        'Unable to fetch drivers.'
                    );
                }

                setDriverListLoading(false);
            }
        );

    }, [userDetails?.access_token]);

    // =====================================================
    // FETCH VAN LIST
    // =====================================================

    useEffect(() => {

        if (!userDetails?.access_token) return;

        setVanListLoading(true);

        postRequestWithToken(
            'all-rsa-van-list',
            {
                email: userDetails?.email,
                userId: userDetails?.user_id,
                service_type: 'EV Roadside Assistance'
            },
            (response) => {

                if (
                    response?.code === 200 &&
                    response?.status === 1
                ) {

                    const options = (
                        response?.data || []
                    ).map((van) => {

                        const value =
                            van.pod_id ?? van.value;

                        const label =
                            van.pod_name ?? van.label;

                        return {
                            value,
                            label: label || value
                        };
                    });

                    setVanOptions(options);

                } else {

                    toast.error(
                        response?.message?.[0] ||
                        'Unable to fetch vans.'
                    );
                }

                setVanListLoading(false);
            }
        );

    }, [userDetails?.access_token]);

    // =====================================================
    // FETCH CHARGING PACKAGE LIST
    // =====================================================

    const fetchPackages = () => {

        if (!userDetails?.access_token) return;

        setPackageLoading(true);

        const fetchPage = (page, totalPages = 1, accumulatedPackages = []) => {

            const payload = {
                userId: userDetails?.user_id,
                email: userDetails?.email,
                page_no: page
            };

            postRequestWithToken(
                'charging-package-list',
                payload,
                (response) => {

                    if (response?.code !== 200) {

                        console.error(
                            'Error in charging-package-list API:',
                            response
                        );

                        toast.error(
                            response?.message?.[0] ||
                            response?.message ||
                            'Unable to fetch charging packages.'
                        );

                        setPackageLoading(false);
                        return;
                    }

                    const currentPackages = Array.isArray(response?.data)
                        ? response.data
                        : [];

                    const updatedPackages = [
                        ...accumulatedPackages,
                        ...currentPackages
                    ];

                    const pages = Number(response?.total_page) || 1;

                    if (page < pages) {

                        fetchPage(
                            page + 1,
                            pages,
                            updatedPackages
                        );

                    } else {

                        setPackageList(updatedPackages);

                        const options = updatedPackages
                            .map((item) => {

                                const value =
                                    item.package_id ??
                                    item.id ??
                                    item.value;

                                const label =
                                    item.package_name ??
                                    item.name ??
                                    item.label;

                                if (
                                    value === undefined ||
                                    value === null ||
                                    !label
                                ) {
                                    return null;
                                }

                                return {
                                    value: String(value),
                                    label: String(label),
                                    ...item
                                };
                            })
                            .filter(Boolean);

                        setPackageOptions(options);

                        setPackageLoading(false);
                    }
                }
            );
        };

        fetchPage(1);
    };

    // =====================================================
    // FETCH PACKAGES ON COMPONENT LOAD
    // =====================================================

    useEffect(() => {

        if (!userDetails?.access_token) return;

        fetchPackages();

    }, [userDetails?.access_token]);

    // =====================================================
    // PACKAGE CHANGE HANDLER
    // =====================================================

    const handlePackageChange = (selectedOption) => {

        setSelectedPackage(selectedOption || null);

        clearError('selectedPackage');

    };

    // =====================================================
    // VALIDATION
    // =====================================================

    const validateForm = () => {

        const newErrors = {};

        const hasPhone = phoneNumber.trim() !== '';
        const hasEmail = emailId.trim() !== '';

        // =================================================
        // INCOMPLETE LEAD
        // STATUS = 0
        // =================================================

        if (!isBookingCompleted) {

            if (!hasPhone && !hasEmail) {

                newErrors.phoneNumber =
                    'Please enter either Phone Number or Email ID.';

                newErrors.emailId =
                    'Please enter either Phone Number or Email ID.';
            }

            if (!leadStatus?.value) {
                newErrors.leadStatus =
                    'Lead Status is required.';
            }

            if (
                leadStatus?.value === 'NC' &&
                !reasonForNonConversion?.value
            ) {
                newErrors.reasonForNonConversion =
                    'Reason for Non-Conversion is required.';
            }

            if (
                reasonForNonConversion?.value === 'other' &&
                !leadRemarks.trim()
            ) {
                newErrors.leadRemarks =
                    'Remarks / Notes are required.';
            }

            if (
                hasPhone &&
                !/^\d{10}$/.test(phoneNumber)
            ) {
                newErrors.phoneNumber =
                    'Please enter a valid 10 digit phone number.';
            }

            if (
                hasEmail &&
                !isValidEmail(emailId)
            ) {
                newErrors.emailId =
                    'Please enter a valid email ID.';
            }

            if (
                locationLink.trim() &&
                !isValidLocationUrl(locationLink)
            ) {
                newErrors.locationLink =
                    'Please enter a valid URL.';
            }

            setErrors(newErrors);

            return Object.keys(newErrors).length === 0;
        }

        // =================================================
        // COMPLETED BOOKING
        // STATUS = 1
        // =================================================

        if (!customerName.trim()) {
            newErrors.customerName =
                'Customer Name is required.';
        }

        if (!selectedPackage?.value) {

            newErrors.selectedPackage =
                'Charging Package is required.';

        }

        if (!phoneNumber.trim()) {

            newErrors.phoneNumber =
                'Phone Number is required.';

        } else if (!/^\d{10}$/.test(phoneNumber)) {

            newErrors.phoneNumber =
                'Please enter a valid 10 digit phone number.';
        }

        if (!emailId.trim()) {

            newErrors.emailId =
                'Email ID is required.';

        } else if (!isValidEmail(emailId)) {

            newErrors.emailId =
                'Please enter a valid email ID.';
        }

        if (!state?.value) {
            newErrors.state = 'State is required.';
        }

        if (!city?.value) {
            newErrors.city = 'City is required.';
        }

        if (!bookingDate) {
            newErrors.bookingDate = 'Booking Date is required.';
        }

        if (!locationLink.trim()) {

            newErrors.locationLink =
                'Location Link is required.';

        } else if (!isValidLocationUrl(locationLink)) {

            newErrors.locationLink =
                'Please enter a valid URL.';
        }

        if (!address.trim()) {
            newErrors.address = 'Address is required.';
        }

        if (!price.trim()) {
            newErrors.price = 'Price including GST is required.';
        }

        if (!vehicleMake?.value) {
            newErrors.vehicleMake = 'Vehicle Make is required.';
        }

        if (!vehicleModel?.value) {
            newErrors.vehicleModel = 'Vehicle Model is required.';
        }

        if (!batteryLevel?.value && batteryLevel?.value !== '0') {
            newErrors.batteryLevel = 'Battery Level is required.';
        }

        if (
            !jumpStartRequired?.value &&
            jumpStartRequired?.value !== '0'
        ) {
            newErrors.jumpStartRequired =
                'Jump Start Required is required.';
        }

        if (!bookingStatus?.value) {
            newErrors.bookingStatus = 'Booking Status is required.';
        }

        // =================================================
        // CANCELLATION VALIDATION
        // =================================================

        if (bookingStatus?.value === 'cancelled') {

            if (!cancellationRemarks.trim()) {
                newErrors.cancellationRemarks =
                    'Cancellation Remarks are required.';
            }
        }

        // =================================================
        // NON-CANCELLED BOOKING VALIDATION
        // =================================================

        if (bookingStatus?.value !== 'cancelled') {

            if (!paymentMode?.value) {
                newErrors.paymentMode =
                    'Mode of Payment is required.';
            }

            if (
                paymentMode?.value === 'online' &&
                paymentProof.length === 0
            ) {
                newErrors.paymentProof =
                    'Payment Proof is required for Online payment.';
            }

            if (!bookingCompletedBy) {
                newErrors.bookingCompletedBy =
                    'Booking Completed By is required.';
            }
        }

        // =================================================
        // COMPLETED BOOKING DATE
        // =================================================

        if (
            bookingStatus?.value === 'completed' &&
            !bookingCompletedDate
        ) {
            newErrors.bookingCompletedDate =
                'Booking Completed Date is required.';
        }

        // =================================================
        // SERVICE TERMS AND CONDITIONS
        // =================================================

        if (
            showServiceTnC &&
            serviceTnC.length === 0
        ) {
            newErrors.serviceTnC =
                'Service Terms & Conditions are required.';
        }

        // =================================================
        // VAN VALIDATION
        // =================================================

        if (showVanField && !bookingVan) {
            newErrors.bookingVan =
                'Please select a Van.';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = (e) => {

        e.preventDefault();

        if (loading) return;

        if (!validateForm()) {

            toast.error('Some fields are missing.');

            return;
        }

        setLoading(true);

        const formData = new FormData();

        const appendIfSet = (key, value) => {

            if (
                value !== undefined &&
                value !== null &&
                value !== ''
            ) {
                formData.append(key, value);
            }
        };

        // =================================================
        // COMMON DETAILS
        // =================================================

        formData.append(
            'status',
            isBookingCompleted ? 'completed' : 'not completed'
        );

        formData.append(
            'is_booking_completed',
            isBookingCompleted ? 'Yes' : 'No'
        );
        // =================================================
        // CHARGING PACKAGE DETAILS
        // =================================================

        appendIfSet(
            'charging_package_id',
            selectedPackage?.value
        );

        appendIfSet(
            'charging_package_name',
            selectedPackage?.label
        );

        formData.append('userId', userDetails?.user_id ?? '');
        formData.append('email', userDetails?.email ?? '');

        formData.append(
            'country_code',
            countryCode || '+91'
        );

        // =================================================
        // LEAD DETAILS
        // =================================================

        if (!isBookingCompleted) {

            appendIfSet(
                'lead_status',
                leadStatus?.value
            );

            appendIfSet(
                'reason_for_non_conversion',
                reasonForNonConversion?.value
            );

            if (reasonForNonConversion?.value === 'other') {
                appendIfSet(
                    'lead_remarks',
                    leadRemarks.trim()
                );
            }
        }

        // =================================================
        // CUSTOMER DETAILS
        // =================================================

        appendIfSet(
            'customer_name',
            customerName.trim()
        );

        appendIfSet(
            'mobile_no',
            phoneNumber.trim()
        );

        appendIfSet(
            'email_id',
            emailId.trim()
        );

        appendIfSet(
            'state',
            state?.value
        );

        appendIfSet(
            'city',
            city?.value
        );

        appendIfSet(
            'booking_date',
            bookingDate
        );

        appendIfSet(
            'location_link',
            locationLink.trim()
        );

        appendIfSet(
            'address',
            address.trim()
        );

        appendIfSet(
            'price',
            price
        );

        // =================================================
        // VEHICLE DETAILS
        // =================================================

        appendIfSet(
            'vehicle_make',
            vehicleMake?.value
        );

        appendIfSet(
            'vehicle_model',
            vehicleModel?.value
        );

        appendIfSet(
            'battery_level',
            batteryLevel?.value
        );

        appendIfSet(
            'jump_start_required',
            jumpStartRequired?.value
        );

        // =================================================
        // BOOKING STATUS
        // =================================================

        appendIfSet(
            'booking_status',
            bookingStatus?.value
        );

        // =================================================
        // CANCELLATION DETAILS
        // =================================================

        if (bookingStatus?.value === 'cancelled') {

            appendIfSet(
                'cancellation_remarks',
                cancellationRemarks.trim()
            );

        } else {

            // =================================================
            // PAYMENT DETAILS
            // =================================================

            appendIfSet(
                'mode_of_payment',
                paymentMode?.value
            );

            if (paymentMode?.value) {
                formData.append('payment_status', 'Paid');
            }

            // =================================================
            // DRIVER DETAILS
            // =================================================

            const selectedDriver = driverOptions.find(
                (driver) =>
                    driver.value === bookingCompletedBy
            );

            appendIfSet(
                'booking_completed_by',
                selectedDriver?.value
            );

            appendIfSet(
                'driver_name',
                selectedDriver?.value
            );

            appendIfSet(
                'rsa_id',
                selectedDriver?.rsa_id
            );

            // =================================================
            // COMPLETED DATE
            // =================================================

            if (
                bookingStatus?.value === 'completed' &&
                bookingCompletedDate
            ) {
                formData.append(
                    'booking_completed_date',
                    bookingCompletedDate
                );
            }

            // =================================================
            // PAYMENT PROOF
            // =================================================

            paymentProof.forEach((file) => {
                formData.append(
                    'proof_of_transaction',
                    file
                );
            });
        }

        // =================================================
        // SERVICE TERMS AND CONDITIONS
        // =================================================

        if (showServiceTnC) {

            serviceTnC.forEach((file) => {
                formData.append(
                    'service_terms_condition',
                    file
                );
            });
        }

        // =================================================
        // VAN DETAILS
        // =================================================

        if (showVanField) {
            appendIfSet('podId', bookingVan);
        }

        // =================================================
        // API CALL
        // =================================================

        postRequestWithTokenAndFile(
            'ev-road-assistance-add-offline-booking',
            formData,
            async (response) => {

                if (
                    response?.code === 200 ||
                    response?.status === 1
                ) {

                    toast.success(
                        response?.message ||
                        'Booking added successfully.'
                    );

                    setTimeout(() => {

                        setLoading(false);

                        navigate(
                            '/electric/ev-road-assistance/rsa-offline-leads'
                        );

                    }, 1000);

                } else {

                    toast.error(
                        response?.message?.[0] ||
                        response?.message ||
                        'Something went wrong.'
                    );

                    console.log(
                        'Error in add offline lead API:',
                        response
                    );

                    setLoading(false);
                }
            }
        );
    };

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    useEffect(() => {

        if (!userDetails?.access_token) {
            navigate('/login');
        }

    }, [navigate, userDetails?.access_token]);

    // =====================================================
    // CANCEL
    // =====================================================

    const handleCancel = () => {

        navigate(
            '/electric/ev-road-assistance/rsa-offline-leads'
        );
    };

    // =====================================================
    // FILE PREVIEW
    // =====================================================

    const renderFilePreview = (file, index, removeHandler) => {

        const isPdf = file.type === 'application/pdf';

        return (
            <div className={styles.imageContainer} key={`${file.name}-${index}`}>
                {isPdf ? (
                    <div className={styles.previewImage}>
                        PDF: {file.name}
                    </div>
                ) : (
                    <img
                        alt={`Preview ${index + 1}`}
                        className={styles.previewImage}
                        src={URL.createObjectURL(file)}
                    />
                )}

                <button
                    type="button"
                    className={styles.removeButton}
                    onClick={() => removeHandler(index)}
                >
                    <AiOutlineClose size={20} />
                </button>
            </div>
        );
    };

    // =====================================================
    // JSX
    // =====================================================

    return (

        <div className={styles.addStationContainer}>

            <ToastContainer />

            <div className={styles.addHeading}>
                Add Mobile EV Charging Offline Booking
            </div>

            <div className={styles.addStationFormSection}>

                <form
                    className={styles.formSection}
                    onSubmit={handleSubmit}
                >
                    {/* =====================================================
                        CHARGING PACKAGE
                    ====================================================== */}

                    {isBookingCompleted && (

                        <div className="row">

                            <div className="col-lg-6">

                                <label className={styles.labelText}>
                                    Charging Package *
                                </label>

                                <div className="row">

                                    <div className="col-xl-10 col-lg-12">

                                        <CustomDropdown
                                            options={packageOptions}
                                            value={selectedPackage}
                                            onChange={handlePackageChange}
                                            placeholder={
                                                packageLoading
                                                    ? 'Loading packages...'
                                                    : packageOptions.length === 0
                                                        ? 'No Packages Available'
                                                        : 'Select Charging Package'
                                            }
                                            labelledBy="Select Charging Package"
                                            closeOnChangedValue={true}
                                            closeOnSelect={true}
                                        />

                                        {errors.selectedPackage && (

                                            <p className={styles.error}>
                                                {errors.selectedPackage}
                                            </p>

                                        )}

                                    </div>

                                </div>

                            </div>

                        </div>

                    )}

                    {/* =====================================================
                        LEAD DETAILS
                    ====================================================== */}
                    {!isBookingCompleted && (

                        <>
                            <div className="row">
                                <div className="col-xl-11 col-lg-12">
                                    <label className={styles.featureLabel}>
                                        Lead Details
                                    </label>
                                </div>
                            </div>

                            <div className="row">

                                <div className="col-lg-6">

                                    <label className={styles.labelText}>
                                        Lead Status *
                                    </label>

                                    <div className="row">
                                        <div className="col-xl-10 col-lg-12">

                                            <CustomDropdown
                                                options={leadStatusOptions}
                                                value={leadStatus}
                                                onChange={(option) => {

                                                    setLeadStatus(option || null);

                                                    setBookingStatus(option || null);

                                                    clearError('leadStatus');
                                                }}
                                                labelledBy="Select Lead Status"
                                                closeOnChangedValue={true}
                                                closeOnSelect={true}
                                            />

                                            {errors.leadStatus && (
                                                <p className={styles.error}>
                                                    {errors.leadStatus}
                                                </p>
                                            )}

                                        </div>
                                    </div>

                                </div>

                                <div className="col-lg-6">

                                    <label className={styles.labelText}>
                                        Reason for Non-Conversion *
                                    </label>

                                    <div className="row">
                                        <div className="col-xl-10 col-lg-12">

                                            <CustomDropdown
                                                options={reasonForNonConversionFilterOptions}
                                                value={reasonForNonConversion}
                                                onChange={(option) => {

                                                    setReasonForNonConversion(
                                                        option?.value
                                                            ? option
                                                            : null
                                                    );

                                                    if (option?.value !== 'other') {
                                                        setLeadRemarks('');
                                                        clearError('leadRemarks');
                                                    }

                                                    clearError(
                                                        'reasonForNonConversion'
                                                    );
                                                }}
                                                labelledBy="Select Reason for Non-Conversion"
                                                closeOnChangedValue={true}
                                                closeOnSelect={true}
                                            />

                                            {errors.reasonForNonConversion && (
                                                <p className={styles.error}>
                                                    {errors.reasonForNonConversion}
                                                </p>
                                            )}

                                        </div>
                                    </div>

                                </div>

                                {reasonForNonConversion?.value === 'other' && (

                                    <div className="col-lg-6">

                                        <label className={styles.labelText}>
                                            Remarks / Notes *
                                        </label>

                                        <div className="row">
                                            <div className="col-xl-10 col-lg-12">

                                                <textarea
                                                    rows={3}
                                                    placeholder="Enter additional details about the lead"
                                                    className={styles.inputField}
                                                    value={leadRemarks}
                                                    onChange={(e) => {

                                                        setLeadRemarks(
                                                            e.target.value
                                                        );

                                                        clearError('leadRemarks');
                                                    }}
                                                />

                                                {errors.leadRemarks && (
                                                    <p className={styles.error}>
                                                        {errors.leadRemarks}
                                                    </p>
                                                )}

                                            </div>
                                        </div>

                                    </div>
                                )}

                            </div>
                        </>
                    )}

                    {/* =====================================================
                        CUSTOMER DETAILS
                    ====================================================== */}

                    <div className="row">
                        <div className="col-xl-11 col-lg-12">
                            <label className={styles.featureLabel}>
                                Customer Details
                            </label>
                        </div>
                    </div>

                    <div className="row">

                        {/* Customer Name */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Customer Name
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <input
                                        type="text"
                                        autoComplete="off"
                                        placeholder="Customer Name"
                                        className={styles.inputField}
                                        value={customerName}
                                        onChange={(e) => {

                                            setCustomerName(e.target.value);

                                            clearError('customerName');
                                        }}
                                    />

                                    {errors.customerName && (
                                        <p className={styles.error}>
                                            {errors.customerName}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* Phone Number */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Phone Number
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <div className={styles.contactNumberRow}>

                                        <div className={styles.countryCodeWrapper}>

                                            <CustomDropdown
                                                options={countryCodeOptions}
                                                value={selectedCountryCode}
                                                onChange={handleCountryCodeChange}
                                                placeholder="+91"
                                            />

                                            {errors.countryCode && (
                                                <p className={styles.error}>
                                                    {errors.countryCode}
                                                </p>
                                            )}

                                        </div>

                                        <div className={styles.contactNumberWrapper}>

                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="off"
                                                placeholder="Phone Number"
                                                className={styles.inputField}
                                                value={phoneNumber}
                                                maxLength={10}
                                                onChange={(e) => {

                                                    const value = e.target.value
                                                        .replace(/\D/g, '')
                                                        .slice(0, 10);

                                                    setPhoneNumber(value);

                                                    setLookupTrigger('mobile');

                                                    setRiderLookupMessage('');

                                                    clearError('phoneNumber');
                                                }}
                                                onBlur={() => {
                                                    if (phoneNumber.length === 10) {
                                                        setLookupTrigger('mobile');
                                                    }
                                                }}
                                            />

                                            {errors.phoneNumber && (
                                                <p className={styles.error}>
                                                    {errors.phoneNumber}
                                                </p>
                                            )}

                                        </div>

                                    </div>

                                </div>
                            </div>

                        </div>

                    </div>

                    <div className="row">

                        {/* Email */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Email ID
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <input
                                        type="email"
                                        autoComplete="off"
                                        placeholder="Email ID"
                                        className={styles.inputField}
                                        value={emailId}
                                        onChange={(e) => {

                                            setEmailId(e.target.value);

                                            setLookupTrigger('email');

                                            setRiderLookupMessage('');

                                            clearError('emailId');
                                        }}
                                        onBlur={() => {
                                            if (isValidEmail(emailId)) {
                                                setLookupTrigger('email');
                                            }
                                        }}
                                    />

                                    {errors.emailId && (
                                        <p className={styles.error}>
                                            {errors.emailId}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* State */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                State
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={stateOptions}
                                        value={state}
                                        onChange={handleStateChange}
                                        placeholder="Select State"
                                        labelledBy="Select State"
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.state && (
                                        <p className={styles.error}>
                                            {errors.state}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                    </div>

                    <div className="row">

                        {/* City */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                City
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={cityOptions}
                                        value={city}
                                        onChange={handleCityChange}
                                        placeholder={
                                            !state
                                                ? 'Select State First'
                                                : cityOptions.length === 0
                                                    ? 'No Cities Available'
                                                    : 'Select City'
                                        }
                                        labelledBy="Select City"
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.city && (
                                        <p className={styles.error}>
                                            {errors.city}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* Booking Date */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Booking Date
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <input
                                        type="date"
                                        className={styles.inputField}
                                        value={bookingDate}
                                        max={new Date().toLocaleDateString('en-CA')}
                                        onChange={(e) => {

                                            setBookingDate(e.target.value);

                                            clearError('bookingDate');
                                        }}
                                    />

                                    {errors.bookingDate && (
                                        <p className={styles.error}>
                                            {errors.bookingDate}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                    </div>

                    <div className="row">

                        {/* Location Link */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Location Link
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <input
                                        type="url"
                                        autoComplete="off"
                                        placeholder="Google Maps Location Link"
                                        className={styles.inputField}
                                        value={locationLink}
                                        onChange={(e) => {

                                            setLocationLink(e.target.value);

                                            clearError('locationLink');
                                        }}
                                    />

                                    {errors.locationLink && (
                                        <p className={styles.error}>
                                            {errors.locationLink}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* Address */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Address
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <textarea
                                        placeholder="Address"
                                        className={styles.inputField}
                                        rows={3}
                                        value={address}
                                        onChange={(e) => {

                                            setAddress(e.target.value);

                                            clearError('address');
                                        }}
                                    />

                                    {errors.address && (
                                        <p className={styles.error}>
                                            {errors.address}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                    </div>

                    <div className="row">

                        {/* Price */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Price Including GST
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <input
                                        type="text"
                                        autoComplete="off"
                                        placeholder="Price Including GST"
                                        className={styles.inputField}
                                        value={price}
                                        onChange={(e) => {

                                            const value = e.target.value;

                                            if (/^\d{0,10}(\.\d{0,2})?$/.test(value)) {

                                                setPrice(value);

                                                clearError('price');
                                            }
                                        }}
                                    />

                                    {errors.price && (
                                        <p className={styles.error}>
                                            {errors.price}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                    </div>

                    {/* =====================================================
                        VEHICLE DETAILS
                    ====================================================== */}

                    <div className="row">
                        <div className="col-xl-11 col-lg-12">
                            <label className={styles.featureLabel}>
                                Vehicle Details
                            </label>
                        </div>
                    </div>

                    <div className="row">

                        {/* Vehicle Make */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Vehicle Make
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={vehicleMakeOptions}
                                        value={vehicleMake}
                                        onChange={handleVehicleMakeChange}
                                        labelledBy="Select Vehicle Make"
                                        placeholder={
                                            vehicleListLoading
                                                ? 'Loading vehicle makes...'
                                                : 'Select Vehicle Make'
                                        }
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.vehicleMake && (
                                        <p className={styles.error}>
                                            {errors.vehicleMake}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* Vehicle Model */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Vehicle Model
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={vehicleModelOptions}
                                        value={vehicleModel}
                                        onChange={handleVehicleModelChange}
                                        labelledBy="Select Vehicle Model"
                                        placeholder={
                                            !vehicleMake
                                                ? 'Select Vehicle Make First'
                                                : vehicleModelOptions.length === 0
                                                    ? 'No Models Available'
                                                    : 'Select Vehicle Model'
                                        }
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.vehicleModel && (
                                        <p className={styles.error}>
                                            {errors.vehicleModel}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                    </div>

                    <div className="row">

                        {/* Battery Level */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Battery Level
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={batteryLevelOptions}
                                        value={batteryLevel}
                                        onChange={(option) => {

                                            setBatteryLevel(option || null);

                                            clearError('batteryLevel');
                                        }}
                                        labelledBy="Select Battery Level"
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.batteryLevel && (
                                        <p className={styles.error}>
                                            {errors.batteryLevel}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* Jump Start */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Jump Start Required
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={jumpStartOptions}
                                        value={jumpStartRequired}
                                        onChange={(option) => {

                                            setJumpStartRequired(option || null);

                                            clearError('jumpStartRequired');
                                        }}
                                        labelledBy="Select Jump Start Required"
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.jumpStartRequired && (
                                        <p className={styles.error}>
                                            {errors.jumpStartRequired}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                    </div>

                    {/* =====================================================
                        PAYMENT DETAILS
                    ====================================================== */}

                    {/* {showPaymentSection && ( */}

                    <>
                        <div className="row">
                            <div className="col-xl-11 col-lg-12">
                                <label className={styles.featureLabel}>
                                    Payment Details
                                </label>
                            </div>
                        </div>

                        <div className="row">

                            {/* Payment Mode */}

                            <div className="col-lg-6">

                                <label className={styles.labelText}>
                                    Mode of Payment
                                </label>

                                <div className="row">
                                    <div className="col-xl-10 col-lg-12">

                                        <CustomDropdown
                                            options={paymentModeOptions}
                                            value={paymentMode}
                                            onChange={(option) => {

                                                setPaymentMode(option || null);

                                                if (option?.value !== 'online') {
                                                    setPaymentProof([]);
                                                    clearError('paymentProof');
                                                }

                                                clearError('paymentMode');
                                            }}
                                            labelledBy="Select Payment Mode"
                                            closeOnChangedValue={true}
                                            closeOnSelect={true}
                                        />

                                        {errors.paymentMode && (
                                            <p className={styles.error}>
                                                {errors.paymentMode}
                                            </p>
                                        )}

                                    </div>
                                </div>

                            </div>

                            {/* Payment Proof */}

                            {paymentMode?.value === 'online' && (

                                <div className="col-lg-6">

                                    <label className={styles.labelText}>
                                        Payment Proof
                                    </label>

                                    <div className="row">
                                        <div className="col-xl-10 col-lg-12">

                                            <div className={styles.uploadContainer}>

                                                <span className={styles.uploadLabel}>
                                                    {paymentProof.length > 0
                                                        ? paymentProof.length > 2
                                                            ? `${paymentProof[0].name}, ${paymentProof[1].name}... (${paymentProof.length - 2} more)`
                                                            : paymentProof.map(file => file.name).join(', ')
                                                        : 'Upload Payment Proof'}
                                                </span>

                                                <label
                                                    htmlFor="galaryImage"
                                                    className={styles.uploadButton}
                                                >
                                                    <MdOutlineCloudUpload />
                                                    Upload
                                                </label>

                                                <input
                                                    type="file"
                                                    multiple
                                                    id="galaryImage"
                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                    onChange={handleGalleryChange}
                                                    className={styles.hiddenInput}
                                                />

                                            </div>

                                            {errors.paymentProof && (
                                                <p className={styles.error}>
                                                    {errors.paymentProof}
                                                </p>
                                            )}

                                        </div>
                                    </div>

                                    {paymentProof.length > 0 && (

                                        <div className="row">
                                            <div className="col-xl-10 col-lg-12">

                                                <div className={styles.galleryContainer}>

                                                    {paymentProof.map((file, index) =>
                                                        renderFilePreview(
                                                            file,
                                                            index,
                                                            handleRemoveGalleryImage
                                                        )
                                                    )}

                                                </div>

                                            </div>
                                        </div>
                                    )}

                                </div>
                            )}

                        </div>
                    </>
                    {/* )} */}

                    {/* =====================================================
                        SERVICE TERMS AND CONDITIONS
                    ====================================================== */}

                    {showServiceTnC && (

                        <>
                            <div className="row">
                                <div className="col-xl-11 col-lg-12">
                                    <label className={styles.featureLabel}>
                                        Service Terms and Conditions
                                    </label>
                                </div>
                            </div>

                            <div className="row">

                                <div className="col-lg-6">

                                    <label className={styles.labelText}>
                                        Service Terms and Conditions
                                    </label>

                                    <div className="row">
                                        <div className="col-xl-10 col-lg-12">

                                            <div className={styles.uploadContainer}>

                                                <span className={styles.uploadLabel}>
                                                    {serviceTnC.length > 0
                                                        ? serviceTnC.length > 2
                                                            ? `${serviceTnC[0].name}, ${serviceTnC[1].name}... (${serviceTnC.length - 2} more)`
                                                            : serviceTnC.map(file => file.name).join(', ')
                                                        : 'Upload Service Terms and Conditions'}
                                                </span>

                                                <label
                                                    htmlFor="serviceTnCUpload"
                                                    className={styles.uploadButton}
                                                >
                                                    <MdOutlineCloudUpload />
                                                    Upload
                                                </label>

                                                <input
                                                    type="file"
                                                    multiple
                                                    id="serviceTnCUpload"
                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                    onChange={handleGalleryChange2}
                                                    className={styles.hiddenInput}
                                                />

                                            </div>

                                            {errors.serviceTnC && (
                                                <p className={styles.error}>
                                                    {errors.serviceTnC}
                                                </p>
                                            )}

                                        </div>
                                    </div>

                                    {serviceTnC.length > 0 && (

                                        <div className="row">
                                            <div className="col-xl-10 col-lg-12">

                                                <div className={styles.galleryContainer}>

                                                    {serviceTnC.map((file, index) =>
                                                        renderFilePreview(
                                                            file,
                                                            index,
                                                            handleRemoveGalleryImage2
                                                        )
                                                    )}

                                                </div>

                                            </div>
                                        </div>
                                    )}

                                </div>

                            </div>
                        </>
                    )}

                    {/* =====================================================
                        BOOKING DETAILS
                    ====================================================== */}

                    <div className="row">
                        <div className="col-xl-11 col-lg-12">
                            <label className={styles.featureLabel}>
                                Booking Details
                            </label>
                        </div>
                    </div>

                    <div className="row">

                        {/* Booking Status */}

                        <div className="col-lg-6">

                            <label className={styles.labelText}>
                                Booking Status
                            </label>

                            <div className="row">
                                <div className="col-xl-10 col-lg-12">

                                    <CustomDropdown
                                        options={
                                            isBookingCompleted
                                                ? bookingStatusOptions
                                                : leadStatusOptions
                                        }
                                        value={bookingStatus}
                                        onChange={handleBookingStatusChange}
                                        labelledBy="Select Booking Status"
                                        closeOnChangedValue={true}
                                        closeOnSelect={true}
                                    />

                                    {errors.bookingStatus && (
                                        <p className={styles.error}>
                                            {errors.bookingStatus}
                                        </p>
                                    )}

                                </div>
                            </div>

                        </div>

                        {/* Booking Completed Date */}

                        {bookingStatus?.value !== 'cancelled' && (

                            <div className="col-lg-6">

                                <label className={styles.labelText}>
                                    Booking Completed Date
                                </label>

                                <div className="row">
                                    <div className="col-xl-10 col-lg-12">

                                        <input
                                            type="date"
                                            className={styles.inputField}
                                            value={bookingCompletedDate}
                                            max={new Date().toLocaleDateString('en-CA')}
                                            onChange={(e) => {

                                                setBookingCompletedDate(
                                                    e.target.value
                                                );

                                                clearError('bookingCompletedDate');
                                            }}
                                        />

                                        {errors.bookingCompletedDate && (
                                            <p className={styles.error}>
                                                {errors.bookingCompletedDate}
                                            </p>
                                        )}

                                    </div>
                                </div>

                            </div>
                        )}

                        {/* Cancellation Remarks */}

                        {showCancellationRemarks && (

                            <div className="col-lg-6">

                                <label className={styles.labelText}>
                                    Cancellation Remarks
                                </label>

                                <div className="row">
                                    <div className="col-xl-10 col-lg-12">

                                        <textarea
                                            rows={3}
                                            placeholder="Enter Cancellation Remarks"
                                            className={styles.inputField}
                                            value={cancellationRemarks}
                                            onChange={(e) => {

                                                setCancellationRemarks(
                                                    e.target.value
                                                );

                                                clearError('cancellationRemarks');
                                            }}
                                        />

                                        {errors.cancellationRemarks && (
                                            <p className={styles.error}>
                                                {errors.cancellationRemarks}
                                            </p>
                                        )}

                                    </div>
                                </div>

                            </div>
                        )}

                    </div>

                    {/* DRIVER AND VAN */}

                    {bookingStatus?.value !== 'cancelled' && (

                        <div className="row">

                            {/* Booking Completed By */}

                            <div className="col-lg-6">

                                <label className={styles.labelText}>
                                    Booking Completed By
                                </label>

                                <div className="row">
                                    <div className="col-xl-10 col-lg-12">

                                        <CustomDropdown
                                            options={driverOptions}
                                            value={
                                                driverOptions.find(
                                                    (driver) =>
                                                        driver.value === bookingCompletedBy
                                                ) || null
                                            }
                                            onChange={(selectedOption) => {

                                                setBookingCompletedBy(
                                                    selectedOption?.value || ''
                                                );

                                                clearError('bookingCompletedBy');
                                            }}
                                            placeholder={
                                                driverListLoading
                                                    ? 'Loading drivers...'
                                                    : driverOptions.length === 0
                                                        ? 'No drivers available'
                                                        : 'Select Driver'
                                            }
                                            labelledBy="Select Driver"
                                            closeOnChangedValue={true}
                                            closeOnSelect={true}
                                        />

                                        {errors.bookingCompletedBy && (
                                            <p className={styles.error}>
                                                {errors.bookingCompletedBy}
                                            </p>
                                        )}

                                    </div>
                                </div>

                            </div>

                            {/* Select Van */}

                            {showVanField && (

                                <div className="col-lg-6">

                                    <label className={styles.labelText}>
                                        Select Van
                                    </label>

                                    <div className="row">
                                        <div className="col-xl-10 col-lg-12">

                                            <CustomDropdown
                                                options={VanOptions}
                                                value={
                                                    VanOptions.find(
                                                        (van) =>
                                                            van.value === bookingVan
                                                    ) || null
                                                }
                                                onChange={(selectedOption) => {

                                                    setBookingVan(
                                                        selectedOption?.value || ''
                                                    );

                                                    clearError('bookingVan');
                                                }}
                                                placeholder={
                                                    vanListLoading
                                                        ? 'Loading vans...'
                                                        : VanOptions.length === 0
                                                            ? 'No vans available'
                                                            : 'Select Van'
                                                }
                                                labelledBy="Select Van"
                                                closeOnChangedValue={true}
                                                closeOnSelect={true}
                                            />

                                            {errors.bookingVan && (
                                                <p className={styles.error}>
                                                    {errors.bookingVan}
                                                </p>
                                            )}

                                        </div>
                                    </div>

                                </div>
                            )}

                        </div>
                    )}

                    {/* =====================================================
                        BUTTONS
                    ====================================================== */}

                    <div className="row">

                        <div className="col-xl-11 col-lg-12">

                            <div className="row">

                                <div className={`col-lg-12 ${styles.editButton}`}>

                                    <button
                                        type="button"
                                        className={styles.editCancelBtn}
                                        onClick={handleCancel}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        disabled={loading}
                                        type="submit"
                                        className={styles.editSubmitBtn}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Save Booking...
                                            </>
                                        ) : (
                                            'Save Booking'
                                        )}
                                    </button>

                                </div>

                            </div>

                        </div>

                    </div>

                </form>

            </div>

        </div>
    );
};

export default AddEVOfflineleads;

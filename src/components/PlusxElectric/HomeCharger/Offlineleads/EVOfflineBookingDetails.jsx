import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './evbookings.module.css';
import BookingDetailsHeader from '../../../SharedComponent/Details/BookingDetails/BookingDetailsHeader.jsx';
import BookingLeftDetails from '../../../SharedComponent/BookingDetails/BookingLeftDetails.jsx';
import BookingDetailsAccordion from '../../../SharedComponent/BookingDetails/BookingDetailsAccordion.jsx';
import Loader from '../../../SharedComponent/Loader/Loader.jsx';
import { postRequestWithToken } from '../../../../api/Requests.js';
import moment from 'moment';
import { formatIndianNumber } from '../../../../utils/statusMapping.js';

const statusMapping = {
    'PNR': 'Payment Not Received',
    'CNF': 'Booking Confirmed',
    'A': 'Assigned',
    'ER': 'Enroute',
    'RL': 'Charging Van Reached at Location',
    'CS': 'Charging Started',
    'CC': 'Charging Completed',
    'PU': 'Completed',
    'VP': 'Vehicle Pickup',
    'RS': 'Reached Charging Spot',
    'WC': 'Work Completed',
    'DO': 'Drop Off',
    'C': 'Cancelled',
    'RO': 'Charging Van Reached at Office',
    'NC': 'Not Converted'
};

const EVOfflineBookingDetails = () => {
    const userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    const navigate = useNavigate();
    const { request_id } = useParams();
    const [bookingDetails, setBookingDetails] = useState();
    const [history, setHistory] = useState([]);
    const [feedBack, setFeedBack] = useState();
    const [loading, setLoading] = useState(false);

    const fetchDetails = () => {
        setLoading(true);
        const obj = {
            userId: userDetails?.user_id,
            email: userDetails?.email,
            request_id: request_id
        };
        postRequestWithToken('portable-charging-offline-booking-details', obj, (response) => {
            if (response.code === 200) {
                setBookingDetails(response?.data?.booking || {});
                setHistory(response?.data?.history);
                setFeedBack(response?.data?.feedBack);
            } else {
                console.log('error in rider-details API', response);
            }
            setLoading(false);
        });
    };
    useEffect(() => {
        if (!userDetails || !userDetails.access_token) {
            navigate('/login');
            return;
        }
        fetchDetails();
    }, []);

    const headerTitles = {
        bookingIdTitle: "Booking ID",
        customerDetailsTitle: "Customer Details",
        driverDetailsTitle: "Driver Details",
        packageDetailsTitle: "Package Details",
    };
    let rsa_data = (bookingDetails?.rsa_data != null) ? bookingDetails?.rsa_data.split(",") : [];
    const content = {
        bookingId: bookingDetails?.request_id,
        customerId: bookingDetails?.rider_id,
        createdAt: bookingDetails?.created_at, //moment(bookingDetails?.created_at).format('DD MMM YYYY h:mm A'),
        driverName: rsa_data ? rsa_data[0] : '',
        driverContact: rsa_data ? rsa_data[1] : '',
        podId: bookingDetails?.pod_id,
        podName: bookingDetails?.pod_name,
        // custBookingCount : bookingDetails?.cust_booking_count || 0,
        customerName: bookingDetails?.name,
        customerEmail: bookingDetails?.email,
        customerContact: `${bookingDetails?.country_code} ${bookingDetails?.contact_no}`,
        imageUrl: bookingDetails?.imageUrl,
        packageId: bookingDetails?.package_id,
        packageName: bookingDetails?.package_name,
        packagePrice: bookingDetails?.package_price,
        packageServiceFee: bookingDetails?.package_service_fee,
        packageChargingCapacity: bookingDetails?.package_charging_capacity,
        packageDescription: bookingDetails?.package_description,
    };
    const sectionTitles1 = {
        bookingStatus: "Booking Status",
        price: "Price",
        vehicle: "Vehicle",
        current_percent: "Vehicle Battery %",
        jumpStart: "Jump Start Reqiured",
        locationLink: "Location Link",
        address: "Address",
        city: "City",
        state: "State",
        modeOfPayment: "Mode Of Payment",
        paymentStatus: "Payment Status",

    }
    const sectionContent1 = {
        bookingStatus: statusMapping[bookingDetails?.order_status] || bookingDetails?.order_status,
        price: formatIndianNumber(bookingDetails?.price) + " INR",
        vehicle: bookingDetails?.vehicle_data,
        current_percent: bookingDetails?.battery_level > 0 ? "More than 5%" : "0%",
        jumpStart: bookingDetails?.jump_start_required,
        locationLink: bookingDetails?.location_link,
        address: (
            <a
                href={`https://www.google.com/maps?q=${bookingDetails?.pickup_latitude},${bookingDetails?.pickup_longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className='linkSection'
            >
                {bookingDetails?.pickup_address || 'View on Map'}
            </a>
        ),
        city: bookingDetails?.city,
        state: bookingDetails?.state,
        modeOfPayment: bookingDetails?.mode_of_payment,
        paymentStatus: bookingDetails?.payment_status,
    }

    const sectionTitles2 = {
        bookingStatus: "Lead Status",
        price: "Reason for Non-Conversion",
        vehicle: "Remarks / Notes",
    }

    const sectionContent2 = {
        bookingStatus: statusMapping[bookingDetails?.lead_status] || bookingDetails?.lead_status,
        price: statusMapping[bookingDetails?.reason_for_non_conversion] || bookingDetails?.reason_for_non_conversion,
        vehicle: bookingDetails?.lead_remarks,
    }

    return (
        <div className='main-container'>
            {loading ? <Loader /> :
                <>
                    <BookingDetailsHeader content={content} titles={headerTitles} sectionContent={sectionContent1} type='evChargingeOfflineBooking' feedBack={feedBack} />
                    <div className={styles.bookingDetailsSection}>
                        <BookingLeftDetails
                            titles={sectionTitles2}
                            content={sectionContent2}
                            type='evRoadAssitanceBooking'
                        />
                        <BookingLeftDetails
                            titles={sectionTitles1}
                            content={sectionContent1}
                            type='evRoadAssitanceBooking'
                            paymentProof={bookingDetails?.proof_of_transaction_url}
                            serviceTnC={bookingDetails?.service_terms_condition_url}
                        />
                        <BookingDetailsAccordion history={history} rsa={content} />
                    </div>
                </>
            }
        </div>
    )
}

export default EVOfflineBookingDetails
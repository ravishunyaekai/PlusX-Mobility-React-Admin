import styles from '../details.module.css';
import { useNavigate } from 'react-router-dom';
import { StarRating } from '../../StarRating/StarRating';
import { formatIndianNumber } from '../../../../utils/statusMapping';

const BookingDetailsHeader = ({ content, titles, packageTitles, packageContent, sectionContent1, type, deviceBatteryData, feedBack }) => {
    const userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    const navigate = useNavigate();
    const handleBookingDetails = (id) => navigate(`/electric/mobile-ev-charging/customer-charging-booking-list/${id}`)
    return (
        <div className={styles.infoCard}>
            <div className="row">
                <div className="col-xl-3 col-lg-6 col-12">
                    <div className={styles.detailsHeaderSection}>
                        <div className={styles.detailsImageSection}>
                            {/* <img src={Person} alt="Person" /> */}
                        </div>
                        <div className={styles.infoBlock}>
                            <span className={styles.infoHeading}>{titles?.bookingIdTitle}</span>
                            <span className={styles.infoHeadText}>{content?.bookingId}</span>
                            <span className={styles.infoText}>{content?.createdAt}</span>
                        </div>
                    </div>
                </div>

                {type == 'residentDetails' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.stationName}</span>
                                <span className={styles.infoText}>{content.country_code} {content.residentMobile}</span>
                                {/* <span className={styles.infoText}>Charger Type: {content.chargerType}</span>
                            <span className={styles.infoText}>Charging For: {content.chargingFor}</span> */}
                            </div>
                        </div>
                    </div>
                )}

                {type == 'communityDetails' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.stationName}</span>
                                <span className={styles.infoText}>{content.residentEmail}</span>
                                {/* <span className={styles.infoText}>Charger Type: {content.chargerType}</span>
                            <span className={styles.infoText}>Charging For: {content.chargingFor}</span> */}
                            </div>
                        </div>
                    </div>
                )}
                {type == 'communityInvoiceDetails' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.residentName}</span>
                                <span className={styles.infoText}>{content.residentEmail}</span>
                                {/* <span className={styles.infoText}>Charger Type: {content.chargerType}</span>
                            <span className={styles.infoText}>Charging For: {content.chargingFor}</span> */}
                            </div>
                        </div>
                    </div>
                )}

                {!type == 'communityDetails' && !type == 'residentDetails' && type !== 'publicChargingStation' && type !== 'evGuide' && type !== 'electricCarLeasing'
                    && type !== 'electricBikeLeasing' && type !== 'buySell' && type !== 'discussionBoard' && type !== 'shop' && type !== 'Offer Details' && type != 'chargesharedetails' && (
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}></div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.customerDetailsTitle}</span>
                                    <span className={styles.infoHeadText}>{content.customerName}</span>
                                    <span className={styles.infoText}>{content.customerContact}</span>
                                    {type === 'portableChargerBooking' &&
                                        <span onClick={() => handleBookingDetails(content.customerId)} className={styles.infoHeadText}>See Previous Booking : {content.custBookingCount}</span>
                                    }
                                </div>
                            </div>
                        </div>
                    )}

                {type === 'Offer Details' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}></div>
                            <div className={styles.infoBlock}>
                                <span className={styles.offerHeading}>{titles.customerDetailsTitle} : <span className={styles.offerHeadText}>{content.customerName}</span></span>
                                <span className={styles.infoText}>Expire On : {content.customerContact}</span>
                            </div>
                        </div>
                    </div>
                )}

                {(type === 'evInsurance' || type === 'portableChargerBooking' || type === 'failedPortableChargerBooking' || type === 'pickAndDropBooking' || type === 'evRoadAssitanceBooking' || type === 'TruckDetails') && content.driverName && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.driverDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.driverName}</span>
                                <span className={styles.infoText}>{content.driverContact}</span>
                            </div>
                        </div>
                    </div>
                )}
                {type === 'evRoadAssitanceOfflineBooking' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}></div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>
                                    {titles.customerDetailsTitle}
                                </span>
                                {content.customerName && (
                                    <span className={styles.infoHeadText}>
                                        {content.customerName}
                                    </span>
                                )}
                                {content.customerEmail && (
                                    <span className={styles.infoHeadText}>
                                        {content.customerEmail}
                                    </span>
                                )}
                                {content.customerContact && (
                                    <span className={styles.infoHeadText}>
                                        {content.customerContact}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {type === 'evChargingeOfflineBooking' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}></div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>
                                    {titles.customerDetailsTitle}
                                </span>
                                {content.customerName && (
                                    <span className={styles.infoHeadText}>
                                        {content.customerName}
                                    </span>
                                )}
                                {content.customerEmail && (
                                    <span className={styles.infoHeadText}>
                                        {content.customerEmail}
                                    </span>
                                )}
                                {content.customerContact && (
                                    <span className={styles.infoHeadText}>
                                        {content.customerContact}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {type === 'evChargingeOfflineBooking' && content.packageName && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}></div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>
                                    {titles.packageDetailsTitle}
                                </span>
                                {content.packageName && (
                                    <span className={styles.infoHeadText}>
                                        {content.packageName}
                                    </span>
                                )}
                                {content.packageServiceFee && (
                                    <span className={styles.infoHeadText}>
                                        Service Fee: ₹{formatIndianNumber(content.packageServiceFee)}
                                    </span>
                                )}
                                {content.packageChargingCapacity && (
                                    <span className={styles.infoHeadText}>
                                        Charging Capacity: {formatIndianNumber(content.packageChargingCapacity)}kW
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
                {(type === 'failedPortableChargerBooking' ||
                    type === 'portableChargerBooking') && (
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}></div>

                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>
                                        {titles.customerDetailsTitle}
                                    </span>

                                    {content.customerName && (
                                        <span className={styles.infoHeadText}>
                                            {content.customerName}
                                        </span>
                                    )}

                                    {content.customerEmail && (
                                        <span className={styles.infoText}>
                                            {content.customerEmail}
                                        </span>
                                    )}

                                    {content.customerContact && (
                                        <span className={styles.infoText}>
                                            {content.customerContact}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                {type === "portableChargerBooking" && packageContent && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}></div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.packageDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.packageName}</span>
                                {/* <span className={styles.infoHeadText}>{content.packageId}</span> */}
                                {/* <span className={styles.infoText}>{content.packageId}</span> */}
                                <span className={styles.infoText}>
                                    Charging Capacity: {packageContent?.chargingCapacity}
                                </span>
                                <span className={styles.infoText}>Charging Fee: {packageContent.chargingFee}</span>
                                <span className={styles.infoText}>Service Fee: {packageContent.serviceFee}</span>
                            </div>
                        </div>
                    </div>
                )}
                {feedBack && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>Customer Feedback</span>
                                <span className={styles.infoHeadText}><StarRating rating={feedBack.rating} className={styles.infoHeadText} /></span>
                                <span className={styles.infoText}>{feedBack.description}</span>
                            </div>
                        </div>
                    </div>
                )}

                {type === 'publicChargingStation' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.stationName}</span>
                                {/* <span className={styles.infoText}>Charger Type: {content.chargerType}</span>
                            <span className={styles.infoText}>Charging For: {content.chargingFor}</span> */}
                            </div>
                        </div>
                    </div>
                )}

                {type === 'publicChargingStation' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.feeDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.price}</span>
                                <span className={styles.infoText}>Charging Point: {content.chargingPoint}</span>
                            </div>
                        </div>
                    </div>
                )}

                {type === 'chargesharedetails' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.stationName}</span>
                                {/* <span className={styles.infoText}>Charger Type: {content.chargerType}</span>
                            <span className={styles.infoText}>Charging For: {content.chargingFor}</span> */}
                            </div>
                        </div>
                    </div>
                )}

                {type === 'chargesharedetails' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.feeDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.charger_type}</span>
                                {/* <span className={styles.infoText}>Charging Point: {content.chargingPoint}</span> */}
                            </div>
                        </div>
                    </div>
                )}


                {type === 'evGuide' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.stationName}</span>
                            </div>
                        </div>
                    </div>
                )}

                {(type === 'electricCarLeasing' || type === 'electricBikeLeasing') && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.stationDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.stationName}</span>
                            </div>
                        </div>
                    </div>
                )}

                {(type == 'buySell' || type === 'discussionBoard') && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}></div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.customerDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.customerName}</span>
                                <span className={styles.infoText}>{content.customerContact}</span>
                            </div>
                        </div>
                    </div>
                )}

                {type === 'buySell' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.vehicleDetailsTitle}</span>
                                <span className={styles.infoHeadText}>{content.vehicleId}</span>
                                <span className={styles.infoText}>{content.vehicleModel}</span>
                                {/* <span className={styles.infoText}>Status: {content.status}</span> */}
                            </div>
                        </div>
                    </div>
                )}

                {type === 'shop' && (
                    <div className="col-xl-3 col-lg-6 col-12">
                        <div className={styles.detailsHeaderSection}>
                            <div className={styles.detailsImageSection}>
                                {/* <img src={Email} alt="Email" /> */}
                            </div>
                            <div className={styles.infoBlock}>
                                <span className={styles.infoHeading}>{titles.shopDetailsTitle}</span>
                                <span className={styles.infoHeadText}>Shop Name: {content.shopName}</span>
                                <span className={styles.infoHeadText}>Contact No: {content.contact || 'N/A'}</span>
                                {/* <span className={styles.infoText}>Charger Type: {content.chargerType}</span>
                            <span className={styles.infoText}>Charging For: {content.chargingFor}</span> */}
                            </div>
                        </div>
                    </div>
                )}

                {(type === 'PODDeviceDetails') && (
                    <>

                        {/* { deviceBatteryData.map((value, index) => (
                          
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}> </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>Current1</span>
                                    <span className={styles.infoHeadText}>{value.current}</span>
                                </div>
                            </div>
                        </div>
                    ))} */}

                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}>

                                </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.driverDetailsTitle}</span>
                                    <span className={styles.infoHeadText}>{content.driverName}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}>

                                </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.podTemp}</span>
                                    <span className={styles.infoHeadText}>{content.podTemp}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}>

                                </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.chargingStatus}</span>
                                    <span className={styles.infoHeadText}>{content.chargingStatus}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}>

                                </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.lastupdate}</span>
                                    <span className={styles.infoHeadText}>{content.lastupdate}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}>

                                </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.consume}</span>
                                    <span className={styles.infoHeadText}>{content.consume}</span>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-lg-6 col-12">
                            <div className={styles.detailsHeaderSection}>
                                <div className={styles.detailsImageSection}>

                                </div>
                                <div className={styles.infoBlock}>
                                    <span className={styles.infoHeading}>{titles.discharge}</span>
                                    <span className={styles.infoHeadText}>{content.discharge}</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};


export default BookingDetailsHeader;

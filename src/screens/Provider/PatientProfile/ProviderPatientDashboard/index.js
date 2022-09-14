import React, { useState, useEffect, useRef, memo, } from 'react'
import {
    View, Text, Image,
    TouchableOpacity, TextInput,
    Dimensions, StyleSheet
} from 'react-native'
import { Divider, Overlay, Button } from 'react-native-elements'
import { connect } from 'react-redux';
import { has_data_upload_ceased_due_internet, store_user_information, update_device_information } from '../../../../redux/actions/UserDataStorageActions/actions'
import { update_auth_state } from '../../../../redux/actions/AuthActions/authActions'
import { get_remote_user_data } from '../../../../redux/actions/RemoteUserData/actions'
import { MainUserManagement } from "../../../../model/UserManagement/MainUserManagement"
import { RemoteUserManagement } from "../../../../model/UserManagement/RemoteUserManagement"
import { isCollectingDeviceData, setConnectedDevice } from '../../../../redux/actions/DeviceActions/actions';
import UsersControlMenu from '../../../../components/UsersControlMenu';
import CentreAI from '../../../../components/CentreAI';
import { update_internet_state } from '../../../../redux/actions/AppState/actions';
import NoInternetModal from '../../../../components/NoInternetModal';
import { update_patient_biometric_parts } from '../../../../redux/actions/BiometricsActions/actions'
import { scale } from 'react-native-size-matters';
import moment from 'moment';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../../../components/CentreAIBack'
import { ECGLiveView } from '../../../../model/MedicalDataStreamer/index';
import HelpMessage from '../../../../components/HelpMessage';
import ProviderPatientHeader from '../../../../components/ProviderPatientHeader';

const { height, width, fontScale } = Dimensions.get('screen')


function DashboardScreen(props) {
    const userManager = new MainUserManagement(props.userProfile)
    const remoteUserManager = new RemoteUserManagement(props.remoteUser)
    const [visible, setVisible] = useState(false);
    const [helpMessageVisible, setHelpMessageVisible] = useState(false)
    const [state, setState] = useState(false);
    const tilesMenuRef = useRef(null);
    // const movementRef = useRef(null)
    const hrRef = useRef(null);
    // const oxRef = useRef(null)
    const hrvRef = useRef(null)





    const currentDay = new Date();

    const [dates, setDates] = useState([
        { key: "TZY", date: moment(currentDay).subtract(3, "days").format("MMMM DD,YYYY"), day: moment(currentDay).subtract(3, "days").format("ddd"), selected: false },
        { key: "AEI", date: moment(currentDay).subtract(2, "days").format("MMMM DD,YYYY"), day: moment(currentDay).subtract(2, "days").format("ddd"), selected: false },
        { key: "gnA", date: moment(currentDay).subtract(1, "days").format("MMMM DD,YYYY"), day: moment(currentDay).subtract(1, "days").format("ddd"), selected: false },
        { key: "PDG", date: moment(currentDay).format("MMMM DD,YYYY"), day: "Today", selected: true }
    ]);

    function FirstComponent(thisProps) {
        return (
            <View style={{ height: "40%" }}>
                    <ProviderPatientHeader props={props} title='Liveview'/>

                {/* <Text style={{color:"#CCFFE5",fontSize:scale(15),justifyContent:"center",alignSelf:"center",}}>Patient</Text> */}

                <View style={{ flexDirection: "row", justifyContent: 'space-between', marginTop: scale(10), width: '100%', flex: 1 }}>
                    {
                        dates.map((value, index, list) => {
                            return (
                                <View style={{ flex: 1 }} key={value.key}>
                                    <TouchableOpacity onPress={() => {

                                        const updatedDate = list.map((d, i) => {
                                            if (index === i) {
                                                d.selected = !d.selected;
                                                return d;
                                            } else {
                                                d.selected = false;
                                                return d;
                                            }
                                        })
                                        setDates(updatedDate)
                                    }}>
                                        <Text style={{ fontSize: scale(18), color: value.selected ? "#8DC9AA" : "white", textAlign: "center" }}>{value.day}</Text>
                                        <Text style={{ fontSize: scale(8), color: value.selected ? "#8DC9AA" : "white", textAlign: "center" }}>{value.date}</Text>
                                        <Divider style={{ height: value.selected ? scale(3) : scale(0), marginTop: scale(7), marginLeft: scale(20), marginRight: scale(20) }} />
                                    </TouchableOpacity>
                                </View>
                            )
                        })
                    }
                </View>
            </View>
        )
    }

    const FirstComponentMemo = memo(FirstComponent)

    function TilesComponents(thisProps) {
        useEffect(() => {
          if (userManager.getUserType() === 'Provider') {

                ECGLiveView.getInstance().getStreamedECGDataFromCloud((data) => {
                    const { Heart_Rate, Heart_Rate_Variability } = data;
                    try {
                        hrRef.current.setNativeProps({
                            text: `${Heart_Rate === -1 ? '...' : Heart_Rate}`
                        })
                        hrvRef.current.setNativeProps({
                            text: `${Heart_Rate_Variability === -1 ? '...' : Heart_Rate_Variability}`
                        })
                    } catch (err) { }


                })
            }
        })

        return (
            <View style={{ height: "100%" }}>

                <View style={{ flexDirection: "row", flexWrap: "nowrap", height: "40%", flex: 1, margin: scale(1) }}>

                    <View style={{ alignSelf: "center", backgroundColor: '#43464B', justifyContent: "center", height: "100%", flex: 1, marginLeft: scale(1), marginRight: scale(3) }}>
                        <TextInput ref={hrRef} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true} style={{ fontSize: scale(52), color: "#8DC9AA", textAlign: 'center' }} value={`0`} editable={false} />
                        <Text allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true} style={styles.readingSubtitles}>Heart Rate</Text>
                    </View>

                    <View style={{ alignSelf: "center", backgroundColor: '#43464B', justifyContent: "center", flex: 1, height: "100%" }}>
                        <TextInput ref={hrvRef} allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true} style={{ fontSize: scale(52), color: "#E3A69F", textAlign: "center" }} value={"0"} editable={false} />
                        <Text allowFontScaling={true} numberOfLines={1} adjustsFontSizeToFit={true} style={styles.readingSubtitles}>Heart Rate Variability</Text>
                    </View>

                </View>

                {/* <View style={{flexDirection:"row",flexWrap:"nowrap",height:"50%",flex:1,margin:scale(1)}}>

                   <View style={{alignSelf:"center",backgroundColor:'#43464B',justifyContent:"center",flex:1,height:"100%",marginLeft:scale(1),marginRight:scale(3)}}>
                       <TextInput  ref={movementRef} allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={{fontSize:scale(52),color:"#E3A69F",textAlign:'center'}} value={`0`} editable={false}/>
                       <Text  allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={styles.readingSubtitles}>Movement</Text>
                   </View> 

                   <View style={{alignSelf:"center",backgroundColor:'#43464B',justifyContent:"center",flex:1,height:"100%"}}> 
                       <TextInput ref={oxRef} allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#D63031",textAlign:'center'}} editable={false} value={`0`}/>
                       <Text  allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={styles.readingSubtitles}>Sp02</Text>
                   </View> 

               </View> */}

            </View>
        )
    }

    const TilesComponentMemo = memo(TilesComponents)

    function HealthDashboardComponent(thisProps) {
        return (
            <View style={{ height: "47.5%", alignSelf: 'center', width: "100%" }}>
                <View style={{ flexDirection: "row", marginLeft: scale(60), marginRight: scale(60), alignItems: 'center', justifyContent: 'center' }}>
                    <Divider style={{ height: scale(2), marginTop: scale(5), alignSelf: "center", width: '30%' }} />
                    <Text style={{ color: "white", textAlign: "center", flex: 1, fontSize: scale(16), margin: scale(5), marginBottom: scale(0) }} allowFontScaling={true} adjustsFontSizeToFit={true} numberOfLines={1}>Vital Statistics</Text>
                    <Divider style={{ height: scale(2), marginTop: scale(5), alignSelf: "center", width: '30%' }} />
                </View>
                <View style={{ borderColor: "#E5E1E6", borderWidth: scale(2), margin: scale(5), alignSelf: "center", width: "93%", marginTop: scale(5), flexDirection: "column", justifyContent: "space-between", padding: scale(5) }}
                    ref={tilesMenuRef} onLayout={({ nativeEvent }) => {
                    }}>
                    <TilesComponentMemo />

                </View>
                {
                    userManager.getUserType() === "Patient" ?
                        <View style={{ width: "100%", flex: 1 }}>
                            <TouchableOpacity style={{ alignSelf: "flex-end", marginRight: scale(16.5), height: scale(40), width: scale(40) }} onPress={() => props.navigation.navigate("PatientDashboardSettingsScreen")}>
                                <Image source={require("../../../../assets/icons/settings.png")} style={{ height: scale(25), width: scale(25), alignSelf: "flex-end" }} />
                            </TouchableOpacity>
                        </View> : <></>
                }
                <NoInternetModal visible={props.hasInternet} />

            </View>
        )
    }
    const HealthDashboardComponentMemo = memo(HealthDashboardComponent)


    return (
        <SafeAreaView style={{ backgroundColor: "#000000", flex: 1, flexDirection: "column" }}>
            <FirstComponentMemo />
            <HealthDashboardComponentMemo />
            <HelpMessage isVisible={helpMessageVisible} setIsVisible={setHelpMessageVisible} />
        </SafeAreaView>

    )
}

const styles = StyleSheet.create({
    readingSubtitles: {

        fontSize: scale(fontScale * 15),
        color: "white",
        textAlign: 'center',
        paddingLeft: scale(2),
        paddingRight: scale(2),
        marginTop: Platform.OS === "android" ? scale(-15) : 0
    },
    readingSubtitlesAndroid: {

        fontSize: 30,
        color: "white",
        textAlign: 'center',
        paddingLeft: scale(2),
        paddingRight: scale(2)
    }
})
const mapStateToProps = state => ({
    userProfile: state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    auth_state: state.authRespObject.auth_state,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    connectedDevice: state.devicesObject.connectedDevice,
    isCollectingData: state.devicesObject.isCollectingData,
    hasInternet: state.appStateObject.hasInternet,
    biometricParts: state.biometricParts.biometricParts,
    servicesList: state.devicesObject.servicesList,
    connectedToDevice: state.devicesObject.isDeviceConnected,
    deviceInformation: state.userDataStorageObject.deviceInformation,
    appVersion: state.userDataStorageObject.appVersion,
})
export default connect(mapStateToProps, {
    store_user_information,
    update_auth_state,
    get_remote_user_data,
    setConnectedDevice,
    update_internet_state,
    update_patient_biometric_parts,
    update_device_information,
    has_data_upload_ceased_due_internet,
    isCollectingDeviceData,

})(DashboardScreen)
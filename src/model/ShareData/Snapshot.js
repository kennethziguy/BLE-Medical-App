export class Snapshot{

    constructor(snap_id,ingest_time){
        this.snap_id = snap_id;
        this.ingest_time = ingest_time;
    }

    get_ingest_time(){
        return this.ingest_time
    }

    convert_ingest_time_to_timestamp(){
        const time = new Date(this.ingest_time);
        return time.valueOf()
    }

    get_snap_id(){
        return this.snap_id
    }
}
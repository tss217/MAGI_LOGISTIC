from fastapi import FastAPI, HTTPException, Depends
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import Team,Bags,Routes
from schema import TeamCreate, TeamResponse, BagResponse, BagCreate, BeepedBagsResponse,RouteResponse,RouteCreate
from crud import BagService,TeamService,RouteService
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
#TEAM

@app.post("/team/",response_model=TeamResponse,status_code=201)
def team_create(team:TeamCreate, service: TeamService = Depends(lambda db=Depends(get_db):TeamService(db))):
    return service.create_team(team)

@app.get("/team/",response_model=list[TeamResponse])
def get_team( service: TeamService = Depends(lambda db=Depends(get_db):TeamService(db))):
    return service.get_team()


#ROUTES

@app.post("/route/",response_model=RouteResponse,status_code=201)
def create_route(route:RouteCreate, service:RouteService = Depends(lambda db=Depends(get_db):RouteService(db))):
    return service.create_route(route)

@app.get("/route/",response_model=list[RouteResponse])
def get_route(service:RouteService = Depends(lambda db=Depends(get_db):RouteService(db))):
    return service.get_route()


#BAG

@app.post("/bag/",response_model=list[BagResponse],status_code=201)
def bag_create(bags:list[BagCreate],service: BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.create_bag(bags)

@app.get("/bag/",response_model=list[BagResponse])
def get_bag(service: BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.get_bags()

@app.get("/bag/team/{team_id}",response_model=list[BagResponse])
def get_bag_by_team(team_id:int,service:BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.get_bag_by_team(team_id)

@app.get("/bag/number/{numberBag}",response_model=BagResponse)
def get_bag_by_number(numberBag:int,service:BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.get_bag_by_number(numberBag)

@app.get("/bag/beep/{numberBag}",response_model=BagResponse)
def beeg_bag(numberBag:int,service:BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.beep(numberBag)

@app.get("/bag/beeped/",response_model=BeepedBagsResponse)
def beeped_bag(service:BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.beeped_bag()

@app.get("/bag/beeped/team/{team_id}", response_model=BeepedBagsResponse)
def beeped_bag_by_team(team_id:int,service:BagService = Depends(lambda db=Depends(get_db):BagService(db))):
    return service.beeped_bag_by_team(team_id)
                      
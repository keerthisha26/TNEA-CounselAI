from flask import Flask, render_template, request, jsonify
import pandas as pd
import traceback

app = Flask(__name__)


# =========================================================
# LOAD DATASET
# =========================================================

file_path = "data/tnea_2024_with_district.csv"

try:

    df = pd.read_csv(file_path)

    print("Dataset loaded successfully!")
    print("Dataset Shape:", df.shape)
    print("Columns:", df.columns.tolist())

except Exception as e:

    print("ERROR while loading dataset:")
    print(e)

    df = pd.DataFrame()


# =========================================================
# HOME
# =========================================================

@app.route("/")
def home():

    return render_template("index.html")


# =========================================================
# FEATURES PAGE
# =========================================================

@app.route("/features")
def features():

    return render_template("features.html")


# =========================================================
# HOW IT WORKS PAGE
# =========================================================

@app.route("/how-it-works")
def how_it_works():

    return render_template("how_it_works.html")


# =========================================================
# ABOUT PAGE
# =========================================================

@app.route("/about")
def about():

    return render_template("about.html")


# =========================================================
# CHATBOT PAGE
# =========================================================

@app.route("/chatbot")
def chatbot():

    return render_template("chatbot.html")


# =========================================================
# RECOMMEND COLLEGES
# =========================================================

@app.route("/recommend", methods=["POST"])
def recommend():

    try:

        data = request.get_json()

        if not data:

            return jsonify({
                "message": "No data received."
            }), 400


        name = data.get("name", "")
        cutoff = data.get("cutoff", "")
        community = data.get("community", "")
        district = data.get("district", "")
        branch = data.get("branch", "")


        print("\n================================")
        print("NEW RECOMMENDATION REQUEST")
        print("================================")

        print("Name:", name)
        print("Cutoff:", cutoff)
        print("Community:", community)
        print("District:", district)
        print("Branch:", branch)


        # =================================================
        # CUTOFF
        # =================================================

        try:

            cutoff = float(cutoff)

        except (ValueError, TypeError):

            return jsonify({
                "message": "Please enter a valid cutoff mark."
            }), 400


        # =================================================
        # DATASET CHECK
        # =================================================

        if df.empty:

            return jsonify({
                "message": "Dataset could not be loaded."
            }), 500


        filtered_df = df.copy()


        # =================================================
        # COMMUNITY
        # =================================================

        community = str(
            community
        ).upper().strip()


        valid_communities = [
            "OC",
            "BC",
            "BCM",
            "MBC",
            "SC",
            "SCA",
            "ST"
        ]


        if community not in valid_communities:

            return jsonify({
                "message": "Invalid community selected."
            }), 400


        # =================================================
        # REQUIRED COLUMNS
        # =================================================

        required_columns = [
            "College Name",
            "Branch",
            "District",
            community
        ]


        missing_columns = [

            col

            for col in required_columns

            if col not in filtered_df.columns

        ]


        if missing_columns:

            return jsonify({

                "message":
                "Dataset column missing: "
                + ", ".join(missing_columns)

            }), 500


        # =================================================
        # DISTRICT FILTER
        # =================================================

        if district and str(
            district
        ).lower() != "all":

            district = str(
                district
            ).strip()


            filtered_df = filtered_df[

                filtered_df["District"]
                .astype(str)
                .str.lower()
                .str.contains(
                    district.lower(),
                    na=False
                )

            ]


        # =================================================
        # BRANCH FILTER
        # =================================================

        if branch and str(
            branch
        ).lower() != "all":

            branch = str(
                branch
            ).strip().lower()


            branch_mapping = {

                "aids":
                "artificial intelligence and data science",

                "cse":
                "computer science",

                "ece":
                "electronics and communication",

                "eee":
                "electrical and electronics",

                "mech":
                "mechanical",

                "civil":
                "civil"

            }


            search_branch = branch_mapping.get(
                branch,
                branch
            )


            filtered_df = filtered_df[

                filtered_df["Branch"]
                .astype(str)
                .str.lower()
                .str.contains(
                    search_branch,
                    na=False
                )

            ]


        # =================================================
        # COMMUNITY CUTOFF
        # =================================================

        filtered_df[community] = pd.to_numeric(

            filtered_df[community],

            errors="coerce"

        )


        filtered_df = filtered_df.dropna(
            subset=[community]
        )


        # =================================================
        # DIFFERENCE
        # =================================================

        filtered_df["Difference"] = (

            cutoff -
            filtered_df[community]

        )


        # =================================================
        # TIER
        # =================================================

        def get_tier(diff):

            if diff >= 15:

                return "SAFE"

            elif diff >= 0:

                return "TARGET"

            else:

                return "DREAM"


        filtered_df["Tier"] = (

            filtered_df["Difference"]
            .apply(get_tier)

        )


        # =================================================
        # DISTANCE
        # =================================================

        filtered_df["Distance"] = abs(

            filtered_df[community] -
            cutoff

        )


        # =================================================
        # SORT
        # =================================================

        filtered_df = filtered_df.sort_values(

            by="Distance",

            ascending=True

        )


        # =================================================
        # TOP 10
        # =================================================

        recommendations = filtered_df.head(10)


        if recommendations.empty:

            return jsonify({

                "message":
                "Sorry, no suitable colleges found "
                "for your preferences."

            })


        # =================================================
        # RESPONSE
        # =================================================

        result = []


        for _, row in recommendations.iterrows():

            result.append({

                "college":
                str(row["College Name"]),

                "branch":
                str(row["Branch"]),

                "district":
                str(row["District"]),

                "cutoff":
                float(row[community]),

                "tier":
                str(row["Tier"])

            })


        print(
            "Recommendations found:",
            len(result)
        )


        return jsonify({

            "message":
            f"Hi {name}! Here are your recommended colleges.",

            "recommendations":
            result

        })


    except Exception as e:

        print("\n================================")
        print("ERROR IN /recommend")
        print("================================")

        print("Error:", str(e))

        traceback.print_exc()


        return jsonify({

            "message":
            "Something went wrong while finding colleges.",

            "error":
            str(e)

        }), 500


# =========================================================
# RUN FLASK
# =========================================================

if __name__ == "__main__":

    print("\n================================")
    print("TNEA CounselAI Starting...")
    print("================================")

    app.run(
        debug=True
    )
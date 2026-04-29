import matplotlib.pyplot as plt
import matplotlib
import datetime
import db_handler
import numpy as np
import pandas as pd
import random
import string
import os

def id_generator(size=6, chars=string.ascii_uppercase + string.digits):
    return ''.join(random.choice(chars) for _ in range(size))

def time_2_series(zipVal1, zipVal2):

    df1 = pd.DataFrame({'dates': zipVal1[0],
                      'val1': zipVal1[1]})

    df2 = pd.DataFrame({'dates': zipVal2[0],
                      'val2': zipVal2[1]})

    df = (df1.merge(df2, how="outer"))

    fig, ax1 = plt.subplots()

    ax1.set_xlabel('Date')
    ax1.set_ylabel('Calories')
    ax1.plot(df['dates'], df['val1'], color='tab:red')
    ax1.tick_params(axis='y', labelcolor='tab:red')

    ax2 = ax1.twinx()
    ax2.set_ylabel('Weight')
    ax2.plot(df['dates'], df['val2'], color='tab:blue')
    ax2.tick_params(axis='y', labelcolor='tab:blue')

    id_code = id_generator()

    dir_path = r"chart/"

    for filename in os.listdir(dir_path):
        file_path = os.path.join(dir_path, filename)

    if os.path.isfile(file_path):
        os.remove(file_path)

    filepath = f"chart/week{id_code}.png"

    plt.savefig(filepath)

    return filepath

def weight_cals_graph(user_id, range_val):
    return time_2_series(db_handler.get_range_calories(user_id, range_val), db_handler.get_range_weight(user_id, range_val))


